/**
 * Počúvajko — Hlavná aplikačná logika
 */
(() => {
  const { AudioEngine, SpeechEngine, matchSoundFromTranscripts, matchVoiceCommand } = window.Pocuvajko;

  // Dynamický katalóg načítaný z data/katalog.json (so zálohou zo sounds-data.js)
  let THEMES = window.Pocuvajko.THEMES || [];
  let SOUNDS = window.Pocuvajko.SOUNDS || [];
  const THEMES_PER_PAGE = 4;

  const audio = new AudioEngine();
  const speech = new SpeechEngine();

  const state = {
    started: false,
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

  // DOM referencie
  const el = {
    welcomeOverlay: document.getElementById('welcome-overlay'),
    btnStartApp: document.getElementById('btn-start-app'),
    fileProtocolWarning: document.getElementById('file-protocol-warning'),
    brandHome: document.getElementById('brand-home'),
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
    renderThemes();
    renderTeacherDictionary();
    updateSttStatus();

    speech.onVoicesUpdated = (voices, selectedURI) => {
      populateVoicesDropdown(voices, selectedURI);
    };
    if (speech.voices.length) {
      populateVoicesDropdown(speech.voices, speech.selectedVoiceURI);
    }

    bindEvents();
  }

  function getTotalThemePages() {
    return Math.max(1, Math.ceil(THEMES.length / THEMES_PER_PAGE));
  }

  function getVisibleThemes() {
    const start = state.themePage * THEMES_PER_PAGE;
    return THEMES.slice(start, start + THEMES_PER_PAGE);
  }

  function renderThemes() {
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
      btn.setAttribute('aria-label', `Téma ${keyNum}: ${theme.title}. ${theme.subtitle || ''}`);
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
      el.themesPageIndicator.textContent = `Strana ${state.themePage + 1} z ${totalPages}`;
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
    say(`Strana ${state.themePage + 1} z ${totalPages}. Sú tu témy: ${names}.`);
  }

  function renderTeacherDictionary() {
    el.teacherDictionary.innerHTML = '';
    for (const item of SOUNDS) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'dict-chip';
      chip.title = `Rozpoznávané slová: ${item.synonyms.join(', ')}`;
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

  function populateVoicesDropdown(voices, selectedURI) {
    el.selectVoice.innerHTML = '';
    if (!voices.length) {
      const opt = document.createElement('option');
      opt.textContent = 'Predvolený hlas systému';
      el.selectVoice.appendChild(opt);
      return;
    }

    // Zoradíme slovenčinu a češtinu úplne hore
    const sorted = [...voices].sort((a, b) => {
      const rank = (v) => {
        const l = v.lang.toLowerCase();
        if (l.startsWith('sk')) return 0;
        if (l.startsWith('cs')) return 1;
        return 2;
      };
      return rank(a) - rank(b);
    });

    for (const v of sorted) {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      if (v.voiceURI === selectedURI) opt.selected = true;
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
      await say('Ahoj! Som Počúvajko. Vyber si jednu zo štyroch veľkých tém, alebo stlač mikrofón a povedz mi, aký zvuk chceš počuť!');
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
      const names = getVisibleThemes().map((t) => t.title).join(', ');
      say(`Sme na hlavnej obrazovke. Máme tu témy: ${names}.`);
    }
  }

  async function openTheme(themeId, speakIntro = true) {
    audio.stopAll();
    speech.stopListening();
    speech.stopSpeaking();
    setMicUI(false);
    audio.playClick();

    const theme = THEMES.find((x) => x.id === themeId);
    if (!theme) return;

    state.activeThemeId = themeId;

    if (theme.isQuiz || themeId === 'quiz') {
      state.view = 'quiz';
      el.themesWrapper.classList.add('hidden');
      el.detailView.classList.add('hidden');
      el.quizView.classList.remove('hidden');
      el.quizStarsPill.classList.remove('hidden');

      if (speakIntro) {
        await say(theme.intro || 'Hurá, zahráme si zvukovú hádanku!');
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
    const items = SOUNDS.filter((s) => s.theme === themeId);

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

    setStatus(`Počúvaj: ${item.name} (${item.onomatopoeia})`);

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
    const pool = SOUNDS.filter((s) => !state.lastQuizIds.includes(s.id));
    const list = pool.length ? pool : SOUNDS;
    const picked = list[Math.floor(Math.random() * list.length)];

    state.quizCurrent = picked;
    state.quizSolved = false;
    state.quizAttempts = 0;
    state.lastQuizIds.push(picked.id);
    if (state.lastQuizIds.length > 6) state.lastQuizIds.shift();

    el.quizMysteryIcon.textContent = '❓';
    el.quizMysteryIcon.classList.remove('solved');
    el.quizPrompt.textContent = 'Počúvaj pozorne... kto alebo čo robí takto?';
    el.quizFeedback.textContent = 'Stlač medzerník alebo mikrofón a povedz odpoveď!';

    await say('Počúvaj pozorne! Kto alebo čo robí takto?');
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
    setStatus('Zopakujem zvuk hádanky. Počúvaj pozorne!');
    await audio.playSoundItem(state.quizCurrent);
    if (!state.quizSolved && state.autoListen && speech.sttSupported && state.view === 'quiz') {
      startVoiceListening();
    }
  }

  async function giveQuizHint() {
    if (!state.quizCurrent || state.quizSolved) return;
    speech.stopListening();
    setMicUI(false);
    el.quizFeedback.textContent = `💡 Nápoveda: ${state.quizCurrent.hint}`;
    await say(`Tu je nápoveda: ${state.quizCurrent.hint}`);
    if (state.autoListen && speech.sttSupported && state.view === 'quiz') {
      startVoiceListening();
    }
  }

  async function revealQuizAnswer() {
    if (!state.quizCurrent) return;
    speech.stopListening();
    setMicUI(false);
    state.quizSolved = true;
    el.quizMysteryIcon.textContent = state.quizCurrent.emoji;
    el.quizMysteryIcon.classList.add('solved');
    el.quizPrompt.textContent = `Bolo to: ${state.quizCurrent.name}!`;
    el.quizFeedback.textContent = state.quizCurrent.fact;
    await say(`Nevadí, nabudúce to určite uhádneš! ${state.quizCurrent.fact}`);
  }

  async function handleQuizAnswer(alternatives) {
    if (!state.quizCurrent || state.quizSolved) return;

    const matched = matchSoundFromTranscripts(alternatives, SOUNDS);
    if (matched && matched.id === state.quizCurrent.id) {
      // Správna odpoveď!
      state.quizSolved = true;
      state.quizStars += 1;
      el.starsCount.textContent = String(state.quizStars);

      el.quizMysteryIcon.textContent = state.quizCurrent.emoji;
      el.quizMysteryIcon.classList.add('solved');
      el.quizPrompt.textContent = `Výborne! Je to ${state.quizCurrent.name}! ⭐`;
      el.quizFeedback.textContent = state.quizCurrent.fact;

      audio.playSuccess();
      await say(`Výborne, šikovný si! Uhádol si! ${state.quizCurrent.fact} Chceš ďalšiu hádanku?`);
    } else {
      state.quizAttempts += 1;
      audio.playTryAgain();
      if (state.quizAttempts === 1) {
        el.quizFeedback.textContent = `Skús ešte raz! 💡 Nápoveda: ${state.quizCurrent.hint}`;
        await say(`Takmer! Skús ešte raz. Tu máš nápovedu: ${state.quizCurrent.hint} Zopakujem ti zvuk.`);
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
    if (!speech.sttSupported) {
      audio.playTryAgain();
      el.micLabel.textContent = '⚠️ V tomto prehliadači mikrofón nejde (otvor v Safari/Chrome)';
      say('Tvoj prehliadač nepodporuje mikrofón. Vyber si zvuk ťuknutím na veľkú kartu.');
      return;
    }

    if (speech.isListening) {
      speech.stopListening();
      audio.playListenStop();
      setMicUI(false);
      return;
    }

    audio.stopAll();
    speech.stopSpeaking();
    // Na iPhone (iOS) nesmieme spustiť Web Audio oscilátor v tej istej milisekunde ako mikrofón,
    // inak iOS okamžite zruší nahrávanie hlasu.
    if (!speech.isIOS) {
      audio.playListenStart();
    }
    setMicUI(true);
    setStatus('Počúvam ťa! Povedz nahlas, aký zvuk chceš počuť...');
    showHeard('');

    speech.startListening({
      onInterim: (text) => {
        showHeard(`Počúvam: „${text}“`);
      },
      onResult: async (alternatives) => {
        setMicUI(false);
        const primary = alternatives[0] || '';
        showHeard(`Počul som: „${primary}“`);
        await processSpokenAlternatives(alternatives);
      },
      onError: (err) => {
        setMicUI(false);
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          el.micLabel.textContent = '⚠️ Povoľ mikrofón a Diktovanie (HTTPS)';
          setStatus('Prosím, povoľte mikrofón v prehliadači (a na iPhone zapnite Diktovanie v Nastaveniach klávesnice).');
          say('Prosím, povoľ mikrofón v prehliadači.');
        } else if (err === 'no-speech') {
          audio.playTryAgain();
          el.micLabel.textContent = '🎤 Nič som nepočul — ťukni a skús znova';
          say('Nič som nepočul. Skús povedať nahlas ešte raz.');
        } else {
          audio.playTryAgain();
          el.micLabel.textContent = `🎤 Skús ťuknúť ešte raz (${err})`;
          say('Prepáč, dobre som nerozumel. Skús to prosím ešte raz.');
        }
      },
      onEnd: (gotFinal) => {
        setMicUI(false);
      }
    });
  }

  async function processSpokenAlternatives(alternatives) {
    // 1. Skontroluj hlasové povely (zopakuj, nápoveda, ďalšia, zmena témy)
    const cmd = matchVoiceCommand(alternatives, THEMES);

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
      if (cmd.type === 'theme') {
        return openTheme(cmd.themeId, true);
      }
    }

    // 2. Ak sme v hádanke, vyhodnoť odpoveď
    if (state.view === 'quiz' && state.quizCurrent && !state.quizSolved) {
      return handleQuizAnswer(alternatives);
    }

    // 3. Nájdeme zhodu medzi všetkými zvukmi (uprednostníme aktuálnu tému)
    const matched = matchSoundFromTranscripts(alternatives, SOUNDS, state.activeThemeId);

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
      ? SOUNDS.filter((s) => s.theme === state.activeThemeId)
      : SOUNDS;
    const examples = samplePool.slice(0, 3).map((s) => s.name).join(', ');
    await say(`Prepáč, to som dobre nepočul. Skús povedať napríklad ${examples}.`);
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
    el.btnMic.classList.toggle('listening', listening);
    el.micIcon.textContent = listening ? '🔴' : '🎤';
    el.micLabel.textContent = listening
      ? 'Počúvam ťa... hovor nahlas!'
      : 'Stlač a povedz zvuk (Medzerník)';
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
      say('Ahoj! Som Počúvajko. Takto znie môj hlas pri rozprávaní deťom.');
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
})();
