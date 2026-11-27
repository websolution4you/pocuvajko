/**
 * Počúvajko — Hlavná aplikačná logika
 */
(() => {
  const { AudioEngine, SpeechEngine, matchSoundFromTranscripts, matchVoiceCommand, I18N } = window.Pocuvajko;

  // Dynamický katalóg načítaný z data/katalog.json (so zálohou zo sounds-data.js)
  let THEMES = window.Pocuvajko.THEMES || [];
  let SOUNDS = window.Pocuvajko.SOUNDS || [];
  const THEMES_PER_PAGE = 4;

  const audio = new AudioEngine();
  const speech = new SpeechEngine();

  const state = {
    started: false,
    lang: 'sk', // 'sk' | 'en'
    view: 'themes', // 'themes' | 'detail' | 'quiz'
    themePage: 0,
    activeThemeId: null,
    activeSound: null,
    autoListen: true,
    quizCurrent: null,
    quizSolved: false,
    quizStars: 0,
    quizAttempts: 0,
    lastQuizIds: []
  };

  function t() {
    return I18N.getUI(state.lang);
  }

  function getThemes() {
    return THEMES.map((th) => I18N.localizeTheme(th, state.lang));
  }

  function getSounds() {
    return SOUNDS.map((s) => I18N.localizeSound(s, state.lang));
  }

  // DOM referencie
  const el = {
    welcomeOverlay: document.getElementById('welcome-overlay'),
    btnStartApp: document.getElementById('btn-start-app'),
    fileProtocolWarning: document.getElementById('file-protocol-warning'),
    brandHome: document.getElementById('brand-home'),
    btnLangSk: document.getElementById('btn-lang-sk'),
    btnLangEn: document.getElementById('btn-lang-en'),
    btnContrast: document.getElementById('btn-contrast'),
    btnTeacher: document.getElementById('btn-teacher'),
    quizStarsPill: document.getElementById('quiz-stars-pill'),
    starsCount: document.getElementById('stars-count'),

    statusMascot: document.getElementById('status-mascot'),
    statusMessage: document.getElementById('status-message'),
    heardTranscript: document.getElementById('heard-transcript'),

    themesWrapper: document.getElementById('themes-wrapper'),
    themesView: document.getElementById('themes-view'),
    themesPagination: document.getElementById('themes-pagination'),
    btnPrevThemes: document.getElementById('btn-prev-themes'),
    btnNextThemes: document.getElementById('btn-next-themes'),
    themesPageIndicator: document.getElementById('themes-page-indicator'),
    detailView: document.getElementById('theme-detail-view'),
    quizView: document.getElementById('quiz-view'),

    btnBackThemes: document.getElementById('btn-back-themes'),
    btnBackFromQuiz: document.getElementById('btn-back-from-quiz'),
    activeThemeTitle: document.getElementById('active-theme-title'),
    activeSoundCard: document.getElementById('active-sound-card'),
    activeSoundEmoji: document.getElementById('active-sound-emoji'),
    playingWaves: document.getElementById('playing-waves'),
    activeSoundOno: document.getElementById('active-sound-ono'),
    activeSoundName: document.getElementById('active-sound-name'),
    activeSoundFact: document.getElementById('active-sound-fact'),
    btnRepeatSound: document.getElementById('btn-repeat-sound'),
    btnAskAnother: document.getElementById('btn-ask-another'),
    themeSoundsGrid: document.getElementById('theme-sounds-grid'),

    quizMysteryIcon: document.getElementById('quiz-mystery-icon'),
    quizPrompt: document.getElementById('quiz-prompt'),
    quizFeedback: document.getElementById('quiz-feedback'),
    btnQuizReplay: document.getElementById('btn-quiz-replay'),
    btnQuizHint: document.getElementById('btn-quiz-hint'),
    btnQuizReveal: document.getElementById('btn-quiz-reveal'),
    btnQuizNext: document.getElementById('btn-quiz-next'),

    btnMic: document.getElementById('btn-mic'),
    micIcon: document.getElementById('mic-icon'),
    micLabel: document.getElementById('mic-label'),

    drawerBackdrop: document.getElementById('drawer-backdrop'),
    teacherDrawer: document.getElementById('teacher-drawer'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    selectVoice: document.getElementById('select-voice'),
    rangeRate: document.getElementById('range-rate'),
    rateValue: document.getElementById('rate-value'),
    chkAutoListen: document.getElementById('chk-autolisten'),
    btnTestTts: document.getElementById('btn-test-tts'),
    sttStatusText: document.getElementById('stt-status-text'),
    teacherDictionary: document.getElementById('teacher-dictionary')
  };

  // ==================== INICIALIZÁCIA ====================

  async function loadCatalog() {
    if (window.location.protocol === 'file:') return;
    try {
      const res = await fetch(`data/katalog.json?v=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.themes) && data.themes.length) THEMES = data.themes;
      if (Array.isArray(data.sounds) && data.sounds.length) SOUNDS = data.sounds;
    } catch (_) {
      // Použije vstavanú zálohu zo sounds-data.js
    }
  }

  async function init() {
    // Na iPhone/mobile mikrofón funguje iba cez HTTPS (okrem localhostu)
    if (
      window.location.protocol === 'http:' &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1'
    ) {
      window.location.replace(`https://${window.location.host}${window.location.pathname}${window.location.search}`);
      return;
    }

    await loadCatalog();
    applyLanguageUI();
    renderThemes();
    renderTeacherDictionary();
    updateSttStatus();

      speech.onVoicesUpdated = () => {
        populateVoicesDropdown();
      };
      if (speech.voices.length) {
        populateVoicesDropdown();
      }

      bindEvents();
    }

    function applyLanguageUI() {
      const ui = t();
      document.documentElement.lang = state.lang;
      document.title = ui.pageTitle;

      // Vlajočky v hornej lište aj v uvítacom okne
      if (el.btnLangSk) {
        el.btnLangSk.classList.toggle('active', state.lang === 'sk');
        el.btnLangSk.setAttribute('aria-pressed', String(state.lang === 'sk'));
      }
      if (el.btnLangEn) {
        el.btnLangEn.classList.toggle('active', state.lang === 'en');
        el.btnLangEn.setAttribute('aria-pressed', String(state.lang === 'en'));
      }
      document.querySelectorAll('[data-switch-lang]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.switchLang === state.lang);
      });

      // Úvodná obrazovka
      const wTitle = document.getElementById('welcome-title');
      const wDesc = document.querySelector('.welcome-desc');
      const wStartText = el.btnStartApp.querySelector('span:last-child');
      const wHint = document.querySelector('.welcome-hint');
      if (wTitle) wTitle.textContent = ui.welcomeTitle;
      if (wDesc) wDesc.textContent = ui.welcomeDesc;
      if (wStartText) wStartText.textContent = ui.startBtn;
      if (wHint) wHint.innerHTML = ui.welcomeHint;

      // Horná lišta a status
      const brandSub = document.querySelector('.brand-sub');
      const contrastText = el.btnContrast.querySelector('span:last-child');
      const teacherText = el.btnTeacher.querySelector('span:last-child');
      const heroGreeting = document.querySelector('.hero-greeting');
      if (brandSub) brandSub.textContent = ui.brandSub;
      if (contrastText) contrastText.textContent = ui.contrastBtn;
      if (teacherText) teacherText.textContent = ui.teacherBtn;
      if (heroGreeting) heroGreeting.textContent = ui.heroGreeting;
      if (!state.started) setStatus(ui.initialStatus);

      // Tlačidlá v detailoch a stránkovaní
      el.btnBackThemes.innerHTML = `<span aria-hidden="true">⬅️</span><span>${ui.backToThemes}</span>`;
      el.btnBackFromQuiz.innerHTML = `<span aria-hidden="true">⬅️</span><span>${ui.backToThemes}</span>`;
      el.btnPrevThemes.innerHTML = `<span aria-hidden="true">⬅️</span> ${ui.prevThemes}`;
      el.btnNextThemes.innerHTML = `${ui.nextThemes} <span aria-hidden="true">➡️</span>`;
      el.btnRepeatSound.innerHTML = `<span aria-hidden="true">🔁</span> ${ui.repeatSound}`;
      el.btnAskAnother.innerHTML = `<span aria-hidden="true">🎤</span> ${ui.askAnother}`;

      // Hádanka
      const quizTitleEl = el.quizView.querySelector('.detail-title');
      if (quizTitleEl) quizTitleEl.textContent = ui.quizTitle;
      el.btnQuizReplay.innerHTML = `<span aria-hidden="true">🔊</span> ${ui.quizReplay}`;
      el.btnQuizHint.innerHTML = `<span aria-hidden="true">💡</span> ${ui.quizHintBtn}`;
      el.btnQuizReveal.innerHTML = `<span aria-hidden="true">👀</span> ${ui.quizRevealBtn}`;
      el.btnQuizNext.innerHTML = `<span aria-hidden="true">➡️</span> ${ui.quizNextBtn}`;

      setMicUI(speech.isListening);

      // Panel pre učiteľku
      const drawerTitle = el.teacherDrawer.querySelector('.drawer-header h2');
      if (drawerTitle) drawerTitle.textContent = ui.teacherTitle;
      const groups = el.teacherDrawer.querySelectorAll('.setting-group');
      if (groups[0]) {
        groups[0].querySelector('h3').textContent = ui.voiceHeading;
        const lbls = groups[0].querySelectorAll('.setting-label');
        if (lbls[0]) lbls[0].textContent = ui.voiceLabel;
        const chkSpan = groups[0].querySelector('.setting-checkbox span');
        if (chkSpan) chkSpan.textContent = ui.autoListenLabel;
        el.btnTestTts.textContent = ui.testTtsBtn;
      }
      if (groups[1]) groups[1].querySelector('h3').textContent = ui.sttHeading;
      if (groups[2]) groups[2].querySelector('h3').textContent = ui.shortcutsHeading;
      if (groups[3]) {
        groups[3].querySelector('h3').textContent = ui.manageHeading;
        groups[3].querySelector('.setting-note').textContent = ui.manageNote;
        const a = groups[3].querySelector('a');
        if (a) a.textContent = ui.manageBtn;
      }
      if (groups[4]) {
        groups[4].querySelector('h3').textContent = ui.dictHeading;
        groups[4].querySelector('.setting-note').innerHTML = ui.dictNote;
      }
    }

    function setLanguage(lang, announce = true) {
      const next = lang === 'en' ? 'en' : 'sk';
      if (state.lang === next) return;
      state.lang = next;
      speech.setLanguage(next);
      audio.stopAll();
      speech.stopListening();
      speech.stopSpeaking();

      applyLanguageUI();
      renderThemes();
      renderTeacherDictionary();
      populateVoicesDropdown();

      if (state.view === 'detail' && state.activeThemeId) {
        const th = getThemes().find((x) => x.id === state.activeThemeId);
        if (th) el.activeThemeTitle.textContent = `${th.emoji} ${th.title}`;
        renderThemeSounds(state.activeThemeId);
        if (state.activeSound) {
          const locS = getSounds().find((s) => s.id === state.activeSound.id);
          if (locS) {
            el.activeSoundOno.textContent = locS.onomatopoeia;
            el.activeSoundName.textContent = locS.name;
            el.activeSoundFact.textContent = locS.fact;
          }
        }
      } else if (state.view === 'quiz' && state.quizCurrent) {
        const locQ = getSounds().find((s) => s.id === state.quizCurrent.id);
        if (locQ) state.quizCurrent = locQ;
        el.quizPrompt.textContent = t().quizPrompt;
        el.quizFeedback.textContent = t().quizFeedbackPrompt;
      }

      if (announce && state.started) {
        say(t().langSwitchedSpeech);
      }
    }

    function getTotalThemePages() {
      return Math.max(1, Math.ceil(THEMES.length / THEMES_PER_PAGE));
    }

    function getVisibleThemes() {
      const start = state.themePage * THEMES_PER_PAGE;
      return getThemes().slice(start, start + THEMES_PER_PAGE);
    }

    function renderThemes() {
      const ui = t();
      const totalPages = getTotalThemePages();
      if (state.themePage >= totalPages) state.themePage = 0;

      const visible = getVisibleThemes();
      el.themesView.innerHTML = '';

      visible.forEach((theme, idx) => {
        const keyNum = String(idx + 1);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'theme-tile';
        btn.style.background = theme.bgGradient || 'linear-gradient(135deg, #3a86ff 0%, #26547c 100%)';
        btn.dataset.themeId = theme.id;
        btn.setAttribute('aria-label', ui.themeLabel(keyNum, theme.title, theme.subtitle || ''));
        btn.innerHTML = `
      <span class="theme-key-badge" aria-hidden="true">${keyNum}</span>
      <span class="theme-emoji" aria-hidden="true">${theme.emoji || '🔊'}</span>
      <span class="theme-title">${theme.title}</span>
      <span class="theme-subtitle">${theme.subtitle || ''}</span>
    `;
        btn.addEventListener('click', () => openTheme(theme.id));
        el.themesView.appendChild(btn);
      });

      // Stránkovanie sa zobrazí iba vtedy, keď je viac ako 4 témy
      if (totalPages > 1) {
        el.themesPagination.classList.remove('hidden');
        el.themesPageIndicator.textContent = ui.pageIndicator(state.themePage + 1, totalPages);
        el.btnPrevThemes.disabled = state.themePage === 0;
        el.btnNextThemes.disabled = state.themePage >= totalPages - 1;
      } else {
        el.themesPagination.classList.add('hidden');
      }
    }

    function changeThemePage(delta) {
      const totalPages = getTotalThemePages();
      if (totalPages <= 1) return;
      const nextPage = Math.max(0, Math.min(totalPages - 1, state.themePage + delta));
      if (nextPage === state.themePage) return;

      state.themePage = nextPage;
      audio.playClick();
      renderThemes();

      const names = getVisibleThemes().map((t) => t.title).join(', ');
      say(t().pageSpeech(state.themePage + 1, totalPages, names));
    }

    function renderTeacherDictionary() {
      el.teacherDictionary.innerHTML = '';
        for (const item of getSounds()) {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'dict-chip';
          chip.title = `${item.synonyms.join(', ')}`;
          chip.innerHTML = `<span>${item.emoji}</span><span>${item.name}</span>`;
          chip.addEventListener('click', () => {
            closeDrawer();
            if (!state.started) startApp(false);
            openTheme(item.theme, false);
            playAndExplainSound(item);
          });
          el.teacherDictionary.appendChild(chip);
        }
      }

        function populateVoicesDropdown() {
          el.selectVoice.innerHTML = '';
            const filtered = speech.getFilteredVoices();
            if (!filtered.length) {
              const opt = document.createElement('option');
              opt.textContent = state.lang === 'en' ? 'System default voice' : 'Predvolený hlas systému';
              el.selectVoice.appendChild(opt);
              return;
            }

              for (const v of filtered) {
                const opt = document.createElement('option');
                opt.value = v.voiceURI;
                const flag = v.lang.toLowerCase().startsWith('sk') ? '🇸🇰' : '🇬🇧';
                opt.textContent = `${flag} ${v.name} (${v.lang})`;
                if (v.voiceURI === speech.selectedVoiceURI) opt.selected = true;
                el.selectVoice.appendChild(opt);
              }
            }

            function updateSttStatus() {
              const isFile = window.location.protocol === 'file:';
              if (isFile && el.fileProtocolWarning) {
                el.fileProtocolWarning.classList.remove('hidden');
              }

              if (!speech.sttSupported) {
                el.sttStatusText.innerHTML = '⚠️ <strong>Tento prehliadač nepodporuje rozpoznávanie reči.</strong> Pre hlasové ovládanie odporúčame otvoriť stránku v <strong>Google Chrome</strong> alebo <strong>Microsoft Edge</strong>. Dotykové karty fungujú všade.';
              } else if (isFile) {
                el.sttStatusText.innerHTML = '⚠️ <strong>Otvorené ako lokálny súbor (<code>file://</code>).</strong> Prehliadač sa bude na mikrofón pýtať opakovane. Spustite <strong>spusti-pocuvajka.bat</strong> (<code>http://localhost:3456</code>), kde si povolenie zapamätá natrvalo.';
              } else {
                el.sttStatusText.innerHTML = '✅ <strong>Mikrofón (Web Speech API, sk-SK) je pripravený.</strong> Na tejto adrese si prehliadač povolenie zapamätá natrvalo.';
              }
            }

            // ==================== ŠTART A NAVIGÁCIA ====================

            async function startApp(speakGreeting = true) {
              state.started = true;
              el.welcomeOverlay.classList.add('hidden');
              audio.ensureContext();
              audio.playClick();

              if (speakGreeting) {
                speech.unlocked = true;
                // Spustíme hlas priamo synchrónne v rámci ťuknutia (odomkne TTS na iOS aj Androide)
                await say(t().welcomeSpeech);
              } else {
                speech.unlock();
                audio.playSuccess();
              }
            }

            function showHome(announce = true) {
              audio.stopAll();
              speech.stopListening();
              speech.stopSpeaking();
              setMicUI(false);

              state.view = 'themes';
              state.activeThemeId = null;

              el.themesWrapper.classList.remove('hidden');
              el.detailView.classList.add('hidden');
              el.quizView.classList.add('hidden');

              if (announce) {
                audio.playClick();
                const names = getVisibleThemes().map((th) => th.title).join(', ');
                say(t().homeSpeech(names));
              }
            }

            async function openTheme(themeId, speakIntro = true) {
              audio.stopAll();
              speech.stopListening();
              speech.stopSpeaking();
              setMicUI(false);
              audio.playClick();

              const theme = getThemes().find((x) => x.id === themeId);
              if (!theme) return;

              state.activeThemeId = themeId;

              if (theme.isQuiz || themeId === 'quiz') {
                state.view = 'quiz';
                el.themesWrapper.classList.add('hidden');
                el.detailView.classList.add('hidden');
                el.quizView.classList.remove('hidden');
                el.quizStarsPill.classList.remove('hidden');

                if (speakIntro) {
                  await say(theme.intro || t().quizTitle);
                }
                startNextRiddle();
                return;
              }

              state.view = 'detail';
              el.themesWrapper.classList.add('hidden');
              el.quizView.classList.add('hidden');
              el.detailView.classList.remove('hidden');

              el.activeThemeTitle.textContent = `${theme.emoji} ${theme.title}`;
              el.activeSoundCard.classList.add('hidden');
              renderThemeSounds(themeId);

              if (speakIntro) {
                await say(theme.intro);
                if (state.autoListen && speech.sttSupported && state.view === 'detail' && state.activeThemeId === themeId) {
                  startVoiceListening();
                }
              }
            }

            function renderThemeSounds(themeId) {
              el.themeSoundsGrid.innerHTML = '';
              const items = getSounds().filter((s) => s.theme === themeId);

              for (const item of items) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'sound-card-btn';
                btn.dataset.soundId = item.id;
                btn.setAttribute('aria-label', `${item.name}, ${item.onomatopoeia}`);
                btn.innerHTML = `
      <span class="sound-card-emoji" aria-hidden="true">${item.emoji}</span>
      <span class="sound-card-name">${item.name}</span>
      <span class="sound-card-ono">${item.onomatopoeia}</span>
    `;
                btn.addEventListener('click', () => playAndExplainSound(item));
                el.themeSoundsGrid.appendChild(btn);
              }
            }

            // ==================== PREHRANIE ZVUKU A FAKTU ====================

            async function playAndExplainSound(item) {
              speech.stopListening();
              speech.stopSpeaking();
              setMicUI(false);

              state.activeSound = item;

              // Zvýrazni aktívnu kartu v mriežke
              document.querySelectorAll('.sound-card-btn').forEach((b) => {
                b.classList.toggle('is-active', b.dataset.soundId === item.id);
              });

              // Zobraz veľkú kartu zvuku
              el.activeSoundCard.classList.remove('hidden');
              el.activeSoundEmoji.textContent = item.emoji;
              el.activeSoundOno.textContent = item.onomatopoeia;
              el.activeSoundName.textContent = item.name;
              el.activeSoundFact.textContent = item.fact;
              el.playingWaves.classList.add('playing');

              setStatus(t().listeningPrefix(item.name, item.onomatopoeia));

              await audio.playSoundItem(item);
              el.playingWaves.classList.remove('playing');

              // Krátka pauza, aby mobilný prehliadač uvoľnil audio kanál pre syntézu reči (TTS)
              await new Promise((r) => setTimeout(r, 140));

              // Ak medzitým používateľ neodišiel z obrazovky, povieme krátky fakt
              if (state.activeSound && state.activeSound.id === item.id && state.view === 'detail') {
                await say(item.fact);
              }
            }

            // ==================== ZVUKOVÁ HÁDANKA (KVÍZ) ====================

            async function startNextRiddle() {
              audio.stopAll();
              speech.stopListening();
              speech.stopSpeaking();
              setMicUI(false);

              // Vyberieme zvuk, ktorý sme práve nehádali
              const allSounds = getSounds();
              const pool = allSounds.filter((s) => !state.lastQuizIds.includes(s.id));
              const list = pool.length ? pool : allSounds;
              const picked = list[Math.floor(Math.random() * list.length)];

              state.quizCurrent = picked;
              state.quizSolved = false;
              state.quizAttempts = 0;
              state.lastQuizIds.push(picked.id);
              if (state.lastQuizIds.length > 6) state.lastQuizIds.shift();

              const ui = t();
              el.quizMysteryIcon.textContent = '❓';
              el.quizMysteryIcon.classList.remove('solved');
              el.quizPrompt.textContent = ui.quizPrompt;
              el.quizFeedback.textContent = ui.quizFeedbackPrompt;

              await say(ui.quizListenSpeech);
              if (state.view !== 'quiz') return;

              await audio.playSoundItem(picked);
              if (state.view !== 'quiz') return;

              if (state.autoListen && speech.sttSupported) {
                startVoiceListening();
              }
            }

            async function replayQuizSound() {
              if (!state.quizCurrent) return;
              speech.stopListening();
              speech.stopSpeaking();
              setMicUI(false);
              setStatus(t().quizReplaySpeech);
              await audio.playSoundItem(state.quizCurrent);
              if (!state.quizSolved && state.autoListen && speech.sttSupported && state.view === 'quiz') {
                startVoiceListening();
              }
            }

            async function giveQuizHint() {
              if (!state.quizCurrent || state.quizSolved) return;
              speech.stopListening();
              setMicUI(false);
              const ui = t();
              el.quizFeedback.textContent = `${ui.quizHintPrefix} ${state.quizCurrent.hint}`;
              await say(ui.quizHintSpeech(state.quizCurrent.hint));
              if (state.autoListen && speech.sttSupported && state.view === 'quiz') {
                startVoiceListening();
              }
            }

            async function revealQuizAnswer() {
              if (!state.quizCurrent) return;
              speech.stopListening();
              setMicUI(false);
              const ui = t();
              state.quizSolved = true;
              el.quizMysteryIcon.textContent = state.quizCurrent.emoji;
              el.quizMysteryIcon.classList.add('solved');
              el.quizPrompt.textContent = ui.quizRevealPrompt(state.quizCurrent.name);
              el.quizFeedback.textContent = state.quizCurrent.fact;
              await say(ui.quizRevealSpeech(state.quizCurrent.fact));
            }

            async function handleQuizAnswer(alternatives) {
              if (!state.quizCurrent || state.quizSolved) return;

              const ui = t();
              const matched = matchSoundFromTranscripts(alternatives, getSounds());
              if (matched && matched.id === state.quizCurrent.id) {
                // Správna odpoveď!
                state.quizSolved = true;
                state.quizStars += 1;
                el.starsCount.textContent = String(state.quizStars);

                el.quizMysteryIcon.textContent = state.quizCurrent.emoji;
                el.quizMysteryIcon.classList.add('solved');
                el.quizPrompt.textContent = ui.quizCorrectPrompt(state.quizCurrent.name);
                el.quizFeedback.textContent = state.quizCurrent.fact;

                audio.playSuccess();
                await say(ui.quizCorrectSpeech(state.quizCurrent.fact));
                if (state.autoListen && speech.sttSupported && state.view === 'quiz' && state.quizSolved) {
                  startVoiceListening();
                }
              } else {
                state.quizAttempts += 1;
                audio.playTryAgain();
                if (state.quizAttempts === 1) {
                  el.quizFeedback.textContent = `${ui.quizTryAgainPrefix} ${state.quizCurrent.hint}`;
                  await say(ui.quizTryAgainSpeech(state.quizCurrent.hint));
                  if (state.view === 'quiz') {
                    await audio.playSoundItem(state.quizCurrent);
                    if (state.autoListen && speech.sttSupported) startVoiceListening();
                  }
                } else {
                  await revealQuizAnswer();
                }
              }
            }

            // ==================== HLASOVÉ ROZPOZNÁVANIE (STT) ====================

            function startVoiceListening() {
              const ui = t();
              if (!speech.sttSupported) {
                audio.playTryAgain();
                el.micLabel.textContent = ui.micUnsupported;
                say(ui.micUnsupportedSpeech);
                return;
              }

              if (speech.isListening) {
                speech.finishListening();
                setMicUI(false);
                return;
              }

              audio.stopAll();
              speech.stopSpeaking();
              if (!speech.isIOS) {
                audio.playListenStart();
              }
              setMicUI(true);
              setStatus(ui.micListeningStatus);
              showHeard('');

              speech.startListening({
                onInterim: (text) => {
                  showHeard(t().micInterimPrefix(text));
                },
                onResult: async (alternatives) => {
                  setMicUI(false);
                  const primary = alternatives[0] || '';
                  showHeard(t().micHeardPrefix(primary));
                  await processSpokenAlternatives(alternatives);
                },
                onError: (err) => {
                  setMicUI(false);
                  const cur = t();
                  if (err === 'not-allowed' || err === 'service-not-allowed') {
                    el.micLabel.textContent = cur.micNotAllowedBtn;
                    setStatus(cur.micNotAllowedStatus);
                    say(cur.micNotAllowedSpeech);
                  } else if (err === 'no-speech') {
                    audio.playTryAgain();
                    el.micLabel.textContent = cur.micNoSpeechBtn;
                    say(cur.micNoSpeechSpeech);
                  } else {
                    audio.playTryAgain();
                    el.micLabel.textContent = cur.micErrorBtn(err);
                    say(cur.micErrorSpeech);
                  }
                },
                  onEnd: () => {
                    setMicUI(false);
                  }
                });
            }

            async function processSpokenAlternatives(alternatives) {
              const locThemes = getThemes();
              const locSounds = getSounds();

              // 1. Skontroluj hlasové povely (zopakuj, nápoveda, ďalšia, zmena témy)
              const cmd = matchVoiceCommand(alternatives, locThemes);

              if (cmd) {
                if (cmd.type === 'nextPage') {
                  showHome(false);
                  return changeThemePage(1);
                }
                if (cmd.type === 'prevPage') {
                  showHome(false);
                  return changeThemePage(-1);
                }
                if (cmd.type === 'repeat') {
                  if (state.view === 'quiz') return replayQuizSound();
                  if (state.activeSound) return playAndExplainSound(state.activeSound);
                }
                if (cmd.type === 'hint' && state.view === 'quiz') {
                  return giveQuizHint();
                }
                if (cmd.type === 'next' && state.view === 'quiz') {
                  return startNextRiddle();
                }
                if (cmd.type === 'yes' && state.view === 'quiz' && state.quizSolved) {
                  return startNextRiddle();
                }
                if (cmd.type === 'no') {
                  return showHome(true);
                }
                if (cmd.type === 'theme') {
                  return openTheme(cmd.themeId, true);
                }
              }

              // 1b. Ak čakáme na odpoveď „Chceš ďalšiu hádanku?“ a dieťa povedalo niečo iné
              if (state.view === 'quiz' && state.quizSolved) {
                const promptAgain = state.lang === 'en'
                  ? 'Say yes for another riddle, or no to go back home.'
                  : 'Povedz áno pre ďalšiu hádanku, alebo nie pre návrat na hlavnú obrazovku.';
                await say(promptAgain);
                if (state.autoListen && speech.sttSupported && state.view === 'quiz' && state.quizSolved) {
                  startVoiceListening();
                }
                return;
              }

              // 2. Ak sme v hádanke, vyhodnoť odpoveď
              if (state.view === 'quiz' && state.quizCurrent && !state.quizSolved) {
                return handleQuizAnswer(alternatives);
              }

              // 3. Nájdeme zhodu medzi všetkými zvukmi (uprednostníme aktuálnu tému)
              const matched = matchSoundFromTranscripts(alternatives, locSounds, state.activeThemeId);

              if (matched) {
                if (state.view !== 'detail' || state.activeThemeId !== matched.theme) {
                  openTheme(matched.theme, false);
                }
                await playAndExplainSound(matched);
                return;
              }

              // 4. Nerozumel — priateľsky ponúkneme príklady z aktuálnej témy
              audio.playTryAgain();
              const samplePool = state.activeThemeId && state.activeThemeId !== 'quiz'
      ?locSounds.filter((s) => s.theme === state.activeThemeId)
      : locSounds;
              const examples = samplePool.slice(0, 3).map((s) => s.name).join(', ');
              await say(t().didNotUnderstand(examples));
            }

            // ==================== POMOCNÉ UI FUNKCIE ====================

            async function say(text) {
              setStatus(text);
              el.statusMascot.classList.add('talking');
              await speech.speak(text);
              el.statusMascot.classList.remove('talking');
            }

            function setStatus(text) {
              el.statusMessage.textContent = text;
            }

            function showHeard(text) {
              if (!text) {
                el.heardTranscript.classList.add('hidden');
                el.heardTranscript.textContent = '';
              } else {
                el.heardTranscript.classList.remove('hidden');
                el.heardTranscript.textContent = text;
              }
            }

            function setMicUI(listening) {
              const ui = t();
              el.btnMic.classList.toggle('listening', listening);
              el.micIcon.textContent = listening ? '🔴' : '🎤';
              el.micLabel.textContent = listening ? ui.micListening : ui.micIdle;
            }

            function toggleContrast() {
              const isHigh = document.body.classList.toggle('high-contrast');
              el.btnContrast.setAttribute('aria-pressed', String(isHigh));
              audio.playClick();
            }

            function openDrawer() {
              el.teacherDrawer.classList.add('open');
              el.teacherDrawer.setAttribute('aria-hidden', 'false');
              el.drawerBackdrop.classList.remove('hidden');
              el.btnTeacher.setAttribute('aria-expanded', 'true');
            }

            function closeDrawer() {
              el.teacherDrawer.classList.remove('open');
              el.teacherDrawer.setAttribute('aria-hidden', 'true');
              el.drawerBackdrop.classList.add('hidden');
              el.btnTeacher.setAttribute('aria-expanded', 'false');
            }

            // ==================== UDALOSTI A KLÁVESOVÉ SKRATKY ====================

            function bindEvents() {
              el.btnStartApp.addEventListener('click', () => startApp(true));

              el.brandHome.addEventListener('click', () => showHome(true));
              el.brandHome.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  showHome(true);
                }
              });

              if (el.btnLangSk) el.btnLangSk.addEventListener('click', () => setLanguage('sk', true));
              if (el.btnLangEn) el.btnLangEn.addEventListener('click', () => setLanguage('en', true));
              document.querySelectorAll('[data-switch-lang]').forEach((btn) => {
                btn.addEventListener('click', () => setLanguage(btn.dataset.switchLang, false));
              });

              el.btnContrast.addEventListener('click', toggleContrast);
              el.btnTeacher.addEventListener('click', openDrawer);
              el.btnCloseDrawer.addEventListener('click', closeDrawer);
              el.drawerBackdrop.addEventListener('click', closeDrawer);

              el.btnBackThemes.addEventListener('click', () => showHome(true));
              el.btnBackFromQuiz.addEventListener('click', () => showHome(true));
              el.btnPrevThemes.addEventListener('click', () => changeThemePage(-1));
              el.btnNextThemes.addEventListener('click', () => changeThemePage(1));

              el.btnRepeatSound.addEventListener('click', () => {
                if (state.activeSound) playAndExplainSound(state.activeSound);
              });
              el.btnAskAnother.addEventListener('click', () => startVoiceListening());

              el.btnQuizReplay.addEventListener('click', replayQuizSound);
              el.btnQuizHint.addEventListener('click', giveQuizHint);
              el.btnQuizReveal.addEventListener('click', revealQuizAnswer);
              el.btnQuizNext.addEventListener('click', startNextRiddle);

              el.btnMic.addEventListener('click', () => {
                if (!state.started) startApp(false);
                startVoiceListening();
              });

              // Nastavenia pre učiteľku
              el.selectVoice.addEventListener('change', (e) => {
                speech.setVoice(e.target.value);
              });

              el.rangeRate.addEventListener('input', (e) => {
                const val = Number(e.target.value);
                el.rateValue.textContent = `${val.toFixed(2)}×`;
                speech.setRate(val);
              });

              el.chkAutoListen.addEventListener('change', (e) => {
                state.autoListen = e.target.checked;
              });

              el.btnTestTts.addEventListener('click', () => {
                say(t().testTtsSpeech);
              });

              // Globálne klávesové skratky pre prácu bez pozerania
              document.addEventListener('keydown', (e) => {
                // Ak je otvorená úvodná obrazovka
                if (!state.started) {
                  if (e.code === 'Space' || e.key === 'Enter') {
                    e.preventDefault();
                    startApp(true);
                  }
                  return;
                }

                // Nezasahuj do ovládania v otvorenom šuplíku učiteľky
                if (el.teacherDrawer.classList.contains('open')) {
                  if (e.key === 'Escape') closeDrawer();
                  return;
                }

                if (e.code === 'Space') {
                  e.preventDefault();
                  startVoiceListening();
                } else if (['1', '2', '3', '4'].includes(e.key)) {
                  const visible = getVisibleThemes();
                  const chosen = visible[Number(e.key) - 1];
                  if (chosen) openTheme(chosen.id, true);
                } else if (e.key === 'ArrowRight' && state.view === 'themes') {
                  changeThemePage(1);
                } else if (e.key === 'ArrowLeft' && state.view === 'themes') {
                  changeThemePage(-1);
                } else if (e.key.toLowerCase() === 'r') {
                  if (state.view === 'quiz') replayQuizSound();
                  else if (state.activeSound) playAndExplainSound(state.activeSound);
                } else if (e.key.toLowerCase() === 'h' && state.view === 'quiz') {
                  giveQuizHint();
                } else if (e.key === 'Escape') {
                  showHome(true);
                }
              });
            }

            init();
          }) ();
