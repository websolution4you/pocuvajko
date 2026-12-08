/**
 * Počúvajko — Hlavná aplikačná logika
 */
(() => {
  const { AudioEngine, SpeechEngine, matchSoundFromTranscripts, matchVoiceCommand, normalizeText, I18N, StoriesData, RagEngine } = window.Pocuvajko;

  // Dynamický katalóg načítaný z data/katalog.json (so zálohou zo sounds-data.js)
  let THEMES = window.Pocuvajko.THEMES || [];
  let SOUNDS = window.Pocuvajko.SOUNDS || [];
  const THEMES_PER_PAGE = 6;

  const audio = new AudioEngine();
  const speech = new SpeechEngine();

  const state = {
    started: false,
    lang: 'sk', // 'sk' | 'en'
    view: 'themes', // 'themes' | 'detail' | 'quiz' | 'story'
    themePage: 0,
    activeThemeId: null,
    activeSound: null,
    autoListen: true,
    quizCurrent: null,
    quizSolved: false,
    quizStars: 0,
    quizAttempts: 0,
    lastQuizIds: [],
    storyId: null,
    storyNodeId: null,
    storySubView: 'calendar', // 'calendar' | 'archive' | 'player'
    storySelectedDateLabel: null,
    currentDateKey: StoriesData ? StoriesData.toDateKey() : '',
    lastAskQuestion: '',
    lastAskTitle: '',
    lastAskAnswer: '',
    isHoverSpeaking: false,
    lastHoverThemeId: null,
    lastHoverThemeTime: 0,
    actionId: 0
  };

  function nextActionId() {
    state.actionId += 1;
    return state.actionId;
  }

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
    globalKbBox: document.getElementById('global-kb-box'),
    globalKbTitle: document.getElementById('global-kb-title'),
    globalKbText: document.getElementById('global-kb-text'),
    btnCloseGlobalKb: document.getElementById('btn-close-global-kb'),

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

    storyView: document.getElementById('story-view'),
    btnBackFromStory: document.getElementById('btn-back-from-story'),
    storyMainHeading: document.getElementById('story-main-heading'),
    storyTodayDate: document.getElementById('story-today-date'),
    btnStoryTabCalendar: document.getElementById('btn-story-tab-calendar'),
    btnStoryTabArchive: document.getElementById('btn-story-tab-archive'),
    storyCalendarPanel: document.getElementById('story-calendar-panel'),
    storyCalendarGrid: document.getElementById('story-calendar-grid'),
    storyArchivePanel: document.getElementById('story-archive-panel'),
    storyArchiveHeading: document.getElementById('story-archive-heading'),
    storyArchiveSubtitle: document.getElementById('story-archive-subtitle'),
    storyArchiveGrid: document.getElementById('story-archive-grid'),
    storyCard: document.getElementById('story-card'),
    btnStoryBackCalendar: document.getElementById('btn-story-back-calendar'),
    storyBadge: document.getElementById('story-badge'),
    storyChapter: document.getElementById('story-chapter'),
    storyTitle: document.getElementById('story-title'),
    storySceneEmojis: document.getElementById('story-scene-emojis'),
    storyText: document.getElementById('story-text'),
    storyKbBox: document.getElementById('story-kb-box'),
    storyKbText: document.getElementById('story-kb-text'),
    storyQuestionLabel: document.getElementById('story-question-label'),
    storyQuestion: document.getElementById('story-question'),
    storyChoices: document.getElementById('story-choices'),
    btnStoryRepeat: document.getElementById('btn-story-repeat'),
    btnStoryMic: document.getElementById('btn-story-mic'),
    btnStoryRestart: document.getElementById('btn-story-restart'),

    askView: document.getElementById('ask-view'),
    btnBackFromAsk: document.getElementById('btn-back-from-ask'),
    askMainHeading: document.getElementById('ask-main-heading'),
    askMascot: document.getElementById('ask-mascot'),
    askStageTitle: document.getElementById('ask-stage-title'),
    askIntroText: document.getElementById('ask-intro-text'),
    askAnswerCard: document.getElementById('ask-answer-card'),
    askQuestionAsked: document.getElementById('ask-question-asked'),
    askAnswerTitle: document.getElementById('ask-answer-title'),
    askAnswerText: document.getElementById('ask-answer-text'),
    btnAskMic: document.getElementById('btn-ask-mic'),
    btnAskRepeat: document.getElementById('btn-ask-repeat'),
    askSuggestionsHeading: document.getElementById('ask-suggestions-heading'),
    askSuggestionsGrid: document.getElementById('ask-suggestions-grid'),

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

    //Na ostrej doméne pocuvajko.sk je Editor obsahu skrytý; zobrazí sa iba tvorcovi na localhoste
    const isLocalCreator =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    const editorGroup = document.getElementById('teacher-editor-group');
    if (editorGroup) {
      editorGroup.classList.toggle('hidden', !isLocalCreator);
    }

    await loadCatalog();
    if (RagEngine) {
      await RagEngine.loadFromFile();
      if (RagEngine.detectLocalAiEndpoint) await RagEngine.detectLocalAiEndpoint();
    }
    applyLanguageUI();
    renderThemes();
    renderTeacherDictionary();
    updateSttStatus();

    speech.onVoicesUpdated = () => {
      populateVoicesDropdown();
    };
    populateVoicesDropdown();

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

    // Rozprávky na každý deň (Kalendár + Archív + Prehrávač)
    if (el.btnBackFromStory) {
      el.btnBackFromStory.innerHTML = `<span aria-hidden="true">⬅️</span><span>${ui.backToThemes}</span>`;
    }
    if (el.storyMainHeading) el.storyMainHeading.textContent = ui.storyMainHeading;
    if (el.btnStoryTabCalendar) {
      el.btnStoryTabCalendar.innerHTML = `<span aria-hidden="true">🗓️</span><span>${ui.storyCalendarTab}</span>`;
    }
    if (el.btnStoryTabArchive) {
      el.btnStoryTabArchive.innerHTML = `<span aria-hidden="true">📚</span><span>${ui.storyArchiveTab}</span>`;
    }
    if (el.storyArchiveHeading) el.storyArchiveHeading.textContent = ui.storyArchiveHeading;
    if (el.storyArchiveSubtitle) el.storyArchiveSubtitle.textContent = ui.storyArchiveSubtitle;
    if (el.btnStoryBackCalendar) {
      el.btnStoryBackCalendar.innerHTML = `<span aria-hidden="true">🗓️</span> ${ui.storyBackCalendarBtn}`;
    }
    updateStoryTodayDateLabel();
    if (el.storyQuestionLabel) el.storyQuestionLabel.textContent = ui.storyQuestionLabel;
    const kbTitleEl = el.storyKbBox ? el.storyKbBox.querySelector('.story-kb-title') : null;
    if (kbTitleEl) kbTitleEl.textContent = ui.storyKbTitle;
    if (el.globalKbTitle) el.globalKbTitle.textContent = ui.storyKbTitle;
    if (el.btnStoryRepeat) el.btnStoryRepeat.innerHTML = `<span aria-hidden="true">🔁</span> ${ui.storyRepeatBtn}`;
    if (el.btnStoryMic) el.btnStoryMic.innerHTML = `<span aria-hidden="true">🎤</span> ${ui.storyMicBtn}`;
    if (el.btnStoryRestart) el.btnStoryRestart.innerHTML = `<span aria-hidden="true">🔄</span> ${ui.storyRestartBtn}`;

    // Opýtaj sa Počúvajka
    if (el.btnBackFromAsk) {
      el.btnBackFromAsk.innerHTML = `<span aria-hidden="true">⬅️</span><span>${ui.backToThemes}</span>`;
    }
    if (el.askMainHeading) el.askMainHeading.textContent = ui.askMainHeading;
    if (el.askStageTitle) el.askStageTitle.textContent = ui.askStageTitle;
    if (el.askIntroText) el.askIntroText.textContent = ui.askIntroText;
    if (el.btnAskMic) el.btnAskMic.innerHTML = `<span aria-hidden="true">🎤</span> ${ui.askMicBtn}`;
    if (el.btnAskRepeat) el.btnAskRepeat.innerHTML = `<span aria-hidden="true">🔁</span> ${ui.askRepeatBtn}`;
    if (el.askSuggestionsHeading) el.askSuggestionsHeading.textContent = ui.askSuggestionsHeading;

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
    } else if (state.view === 'story') {
      renderStoryCalendar();
      renderStoryArchive();
      if (state.storySubView === 'player' && state.storyId) {
        renderCurrentStoryNode(false);
      }
    } else if (state.view === 'ask') {
      renderAskSuggestions();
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

  function getListeningPocuvajkoSvg() {
    return `
      <svg class="pocuvajko-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <path class="ear-wave w1" d="M15 44 C7 52, 7 66, 15 74" fill="none" stroke="#FFBE0B" stroke-width="4.5" stroke-linecap="round" />
        <path class="ear-wave w2" d="M8 36 C-2 48, -2 70, 8 82" fill="none" stroke="#00F5D4" stroke-width="4" stroke-linecap="round" />
        <path d="M40 92 C42 78, 92 78, 94 94 L98 116 L34 116 Z" fill="#2EC4B6" />
        <path d="M56 83 Q68 90 78 83" fill="none" stroke="#1B9AAA" stroke-width="3" stroke-linecap="round" />
        <rect x="59" y="74" width="14" height="12" rx="5" fill="#F4B895" />
        <g transform="rotate(-7 66 56)">
          <path d="M40 54 C38 30, 54 22, 72 24 C88 25, 96 36, 93 54 Z" fill="#6B3E26" />
          <path d="M42 54 C42 36, 54 28, 70 28 C86 28, 94 39, 93 56 C92 73, 81 83, 66 83 C51 83, 42 72, 42 54 Z" fill="#FFDAB9" stroke="#E09F73" stroke-width="2.3" />
          <path d="M41 51 C42 33, 55 25, 72 26 C86 27, 94 36, 94 49 C88 39, 78 36, 66 38 C53 39, 46 44, 41 51 Z" fill="#6B3E26" />
          <path d="M62 26 C59 16, 69 13, 73 21 C78 15, 84 19, 78 27" fill="#6B3E26" stroke="#6B3E26" stroke-width="2" stroke-linejoin="round" />
          <circle cx="62" cy="54" r="4" fill="#1E293B" />
          <circle cx="81" cy="54" r="3.8" fill="#1E293B" />
          <circle cx="60.8" cy="52.6" r="1.4" fill="#FFFFFF" />
          <circle cx="79.8" cy="52.6" r="1.3" fill="#FFFFFF" />
          <path d="M56 46 Q62 41 67 45" fill="none" stroke="#6B3E26" stroke-width="2.5" stroke-linecap="round" />
          <path d="M76 45 Q81 41 86 46" fill="none" stroke="#6B3E26" stroke-width="2.5" stroke-linecap="round" />
          <ellipse cx="55" cy="63" rx="5" ry="3" fill="#FF758F" opacity="0.55" />
          <ellipse cx="86" cy="62" rx="4.2" ry="2.8" fill="#FF758F" opacity="0.55" />
          <path d="M72 53 Q76 58 71 61" fill="none" stroke="#D08758" stroke-width="2.3" stroke-linecap="round" />
          <path d="M60 68 Q71 77 81 67" fill="none" stroke="#B91C1C" stroke-width="3" stroke-linecap="round" />
          <ellipse cx="42" cy="58" rx="7.5" ry="10" fill="#FFCCA8" stroke="#E09F73" stroke-width="2.3" />
          <path d="M41 53 C38 56, 38 61, 42 63" fill="none" stroke="#D08758" stroke-width="2" stroke-linecap="round" />
        </g>
        <path d="M42 106 L22 82 C19 78, 21 72, 26 70 L34 68 L48 92 Z" fill="#2EC4B6" stroke="#1B9AAA" stroke-width="2" stroke-linejoin="round" />
        <path d="M25 71 C21 63, 21 51, 27 45 C31 41, 37 42, 38 46 C39 49, 35 51, 33 54 C30 58, 31 64, 35 67 L33 72 Z" fill="#FFCCA8" stroke="#E09F73" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M25 50 Q30 47 35 48" fill="none" stroke="#D08758" stroke-width="1.8" stroke-linecap="round" />
        <path d="M24 56 Q29 53 33 54" fill="none" stroke="#D08758" stroke-width="1.8" stroke-linecap="round" />
        <path d="M33 67 C37 65, 39 68, 36 71" fill="#FFCCA8" stroke="#E09F73" stroke-width="2" stroke-linecap="round" />
      </svg>
    `;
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

      const isAskTile = Boolean(theme.isAsk || theme.id === 'ask');
      const tileHint = (ui.themeTileHints && ui.themeTileHints[theme.id]) || (isAskTile ? ui.askTileHint : (theme.intro || ''));
      btn.setAttribute('aria-label', ui.themeLabel(keyNum, theme.title, tileHint || theme.subtitle || ''));

      if (isAskTile) {
        btn.innerHTML = `
          <span class="theme-key-badge" aria-hidden="true">${keyNum}</span>
          <div class="theme-pocuvajko-avatar" aria-hidden="true">${getListeningPocuvajkoSvg()}</div>
          <span class="theme-title">${theme.title}</span>
          <span class="theme-subtitle">${theme.subtitle || ''}</span>
          ${tileHint ? `<span class="theme-hover-desc">${tileHint}</span>` : ''}
        `;
      } else {
        btn.innerHTML = `
          <span class="theme-key-badge" aria-hidden="true">${keyNum}</span>
          <span class="theme-emoji" aria-hidden="true">${theme.emoji || '🔊'}</span>
          <span class="theme-title">${theme.title}</span>
          <span class="theme-subtitle">${theme.subtitle || ''}</span>
          ${tileHint ? `<span class="theme-hover-desc">${tileHint}</span>` : ''}
        `;
      }

      let hoverTimer = null;
      const triggerHoverPreview = () => {
        if (!state.started || state.view !== 'themes' || speech.isListening) return;
        // Neprerušuj úvodné privítanie ani čítanie zoznamu tém; preruš len predchádzajúci hover náhľad
        if (speech.isSpeaking() && !state.isHoverSpeaking) return;
        const now = Date.now();
        if (state.lastHoverThemeId === theme.id && now - state.lastHoverThemeTime < 4000) return;

        state.lastHoverThemeId = theme.id;
        state.lastHoverThemeTime = now;
        const hoverText = ui.themeHoverSpeech
          ? ui.themeHoverSpeech(theme.title, tileHint || theme.subtitle || '')
          : `${theme.title}! ${tileHint || theme.subtitle || ''}`;
        sayHover(hoverText);
      };

      btn.addEventListener('mouseenter', () => {
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(triggerHoverPreview, 340);
      });
      btn.addEventListener('mouseleave', () => {
        clearTimeout(hoverTimer);
      });
      btn.addEventListener('focus', () => {
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(triggerHoverPreview, 340);
      });
      btn.addEventListener('blur', () => {
        clearTimeout(hoverTimer);
      });
      btn.addEventListener('click', () => {
        clearTimeout(hoverTimer);
        state.isHoverSpeaking = false;
        openTheme(theme.id);
      });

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

    // 1. Predvolený štúdiový hlas Kamila Bartka (Cartesia MP3) ako prvá možnosť
    const kamilOpt = document.createElement('option');
    kamilOpt.value = '__cartesia_kamil__';
    kamilOpt.textContent = state.lang === 'en'
      ? '🎙️ Kamil Bartko — Studio Voice (Default SK)'
      : '🎙️ Kamil Bartko (predvolený hlas)';
    if (state.lang === 'sk' && !speech.userPickedVoice) {
      kamilOpt.selected = true;
    }
    el.selectVoice.appendChild(kamilOpt);

    // 2. Ostatné hlasy z prehliadača (Microsoft Lukáš, Viktoria, anglické hlasy...)
    const filtered = speech.getFilteredVoices();
    for (const v of filtered) {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      const flag = v.lang.toLowerCase().startsWith('sk') ? '🇸🇰' : '🇬🇧';
      opt.textContent = `${flag} ${v.name} (${v.lang})`;
      if ((speech.userPickedVoice || state.lang === 'en') && v.voiceURI === speech.selectedVoiceURI) {
        opt.selected = true;
      }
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
    nextActionId();
    audio.stopAll();
    speech.stopListening();
    speech.stopSpeaking();
    setMicUI(false);

    state.view = 'themes';
    state.activeThemeId = null;
    hideGlobalKbAnswer();

    el.themesWrapper.classList.remove('hidden');
    el.detailView.classList.add('hidden');
    el.quizView.classList.add('hidden');
    if (el.storyView) el.storyView.classList.add('hidden');
    if (el.askView) el.askView.classList.add('hidden');

    if (announce) {
      audio.playClick();
      const names = getVisibleThemes().map((th) => th.title).join(', ');
      say(t().homeSpeech(names));
    }
  }

  async function openTheme(themeId, speakIntro = true) {
    const token = nextActionId();
    audio.stopAll();
    speech.stopListening();
    speech.stopSpeaking();
    setMicUI(false);
    audio.playClick();

    const theme = getThemes().find((x) => x.id === themeId);
    if (!theme) return;

    state.activeThemeId = themeId;

    if (theme.isStory || themeId === 'stories') {
      return openStoryView(speakIntro, theme);
    }

    if (theme.isAsk || themeId === 'ask') {
      return openAskView(speakIntro, theme);
    }

    if (theme.isQuiz || themeId === 'quiz') {
      state.view = 'quiz';
      el.themesWrapper.classList.add('hidden');
      el.detailView.classList.add('hidden');
      if (el.storyView) el.storyView.classList.add('hidden');
      if (el.askView) el.askView.classList.add('hidden');
      el.quizView.classList.remove('hidden');
      el.quizStarsPill.classList.remove('hidden');

      if (speakIntro) {
        const ok = await say(theme.intro || t().quizTitle);
        if (!ok || token !== state.actionId) return;
      }
      startNextRiddle();
      return;
    }

    state.view = 'detail';
    el.themesWrapper.classList.add('hidden');
    el.quizView.classList.add('hidden');
    if (el.storyView) el.storyView.classList.add('hidden');
    if (el.askView) el.askView.classList.add('hidden');
    el.detailView.classList.remove('hidden');

    el.activeThemeTitle.textContent = `${theme.emoji} ${theme.title}`;
    el.activeSoundCard.classList.add('hidden');
    renderThemeSounds(themeId);

    if (speakIntro) {
      const ok = await say(theme.intro);
      if (!ok || token !== state.actionId) return;
      if (state.autoListen && speech.sttSupported && state.view === 'detail' && state.activeThemeId === themeId) {
        startVoiceListening(true);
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
    const token = nextActionId();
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
    if (token !== state.actionId) return;

    // Krátka pauza, aby mobilný prehliadač uvoľnil audio kanál pre syntézu reči (TTS)
    await new Promise((r) => setTimeout(r, 140));
    if (token !== state.actionId) return;

    // Ak medzitým používateľ neodišiel z obrazovky, povieme krátky fakt
    if (state.activeSound && state.activeSound.id === item.id && state.view === 'detail') {
      await say(item.fact);
    }
  }

  // ==================== ZVUKOVÁ HÁDANKA (KVÍZ) ====================

  async function startNextRiddle() {
    const token = nextActionId();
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

    const ok = await say(ui.quizListenSpeech);
    if (!ok || token !== state.actionId || state.view !== 'quiz') return;

    await audio.playSoundItem(picked);
    if (token !== state.actionId || state.view !== 'quiz') return;

    if (state.autoListen && speech.sttSupported) {
      startVoiceListening(true);
    }
  }

  async function replayQuizSound() {
    if (!state.quizCurrent) return;
    const token = nextActionId();
    speech.stopListening();
    speech.stopSpeaking();
    setMicUI(false);
    setStatus(t().quizReplaySpeech);
    await audio.playSoundItem(state.quizCurrent);
    if (token !== state.actionId) return;
    if (!state.quizSolved && state.autoListen && speech.sttSupported && state.view === 'quiz') {
      startVoiceListening(true);
    }
  }

  async function giveQuizHint() {
    if (!state.quizCurrent || state.quizSolved) return;
    const token = nextActionId();
    speech.stopListening();
    setMicUI(false);
    const ui = t();
    el.quizFeedback.textContent = `${ui.quizHintPrefix} ${state.quizCurrent.hint}`;
    const ok = await say(ui.quizHintSpeech(state.quizCurrent.hint));
    if (!ok || token !== state.actionId) return;
    if (state.autoListen && speech.sttSupported && state.view === 'quiz') {
      startVoiceListening(true);
    }
  }

  async function revealQuizAnswer() {
    if (!state.quizCurrent) return;
    nextActionId();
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
    const token = nextActionId();

    const ui = t();
    const directQuizMatch = matchSoundFromTranscripts(alternatives, [state.quizCurrent]);
    const matched = directQuizMatch || matchSoundFromTranscripts(alternatives, getSounds());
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
      const ok = await say(ui.quizCorrectSpeech(state.quizCurrent.fact));
      if (!ok || token !== state.actionId) return;
      if (state.autoListen && speech.sttSupported && state.view === 'quiz' && state.quizSolved) {
        startVoiceListening(true);
      }
    } else {
      state.quizAttempts += 1;
      audio.playTryAgain();
      if (state.quizAttempts === 1) {
        el.quizFeedback.textContent = `${ui.quizTryAgainPrefix} ${state.quizCurrent.hint}`;
        const ok = await say(ui.quizTryAgainSpeech(state.quizCurrent.hint));
        if (!ok || token !== state.actionId) return;
        if (state.view === 'quiz') {
          await audio.playSoundItem(state.quizCurrent);
          if (token !== state.actionId) return;
          if (state.autoListen && speech.sttSupported) startVoiceListening(true);
        }
      } else {
        await revealQuizAnswer();
      }
    }
  }

  // ==================== ROZPRÁVKY NA KAŽDÝ DEŇ (KALENDÁR + ARCHÍV + PREHRÁVAČ) ====================

  function formatTodayDate(lang = state.lang, now = new Date()) {
    const locale = lang === 'en' ? 'en-GB' : 'sk-SK';
    return now.toLocaleDateString(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  function updateStoryTodayDateLabel() {
    if (!el.storyTodayDate) return;
    el.storyTodayDate.textContent = t().storyTodayLabel(formatTodayDate(state.lang));
  }

  function getActiveStoryObj() {
    const list = StoriesData ? StoriesData.getStories(state.lang) : [];
    return list.find((s) => s.id === state.storyId) || list[0] || null;
  }

  function setStorySubView(subView) {
    state.storySubView = subView;
    const isCal = subView === 'calendar';
    const isArch = subView === 'archive';
    const isPlayer = subView === 'player';

    if (el.storyCalendarPanel) el.storyCalendarPanel.classList.toggle('hidden', !isCal);
    if (el.storyArchivePanel) el.storyArchivePanel.classList.toggle('hidden', !isArch);
    if (el.storyCard) el.storyCard.classList.toggle('hidden', !isPlayer);

    if (el.btnStoryTabCalendar) {
      el.btnStoryTabCalendar.classList.toggle('active', isCal);
      el.btnStoryTabCalendar.setAttribute('aria-selected', String(isCal));
    }
    if (el.btnStoryTabArchive) {
      el.btnStoryTabArchive.classList.toggle('active', isArch);
      el.btnStoryTabArchive.setAttribute('aria-selected', String(isArch));
    }

    if (!isPlayer) {
      nextActionId();
      audio.stopAll();
      speech.stopListening();
      speech.stopSpeaking();
      setMicUI(false);
    }
  }

  async function openStoryView(speakIntro = true) {
    const token = nextActionId();
    state.view = 'story';
    el.themesWrapper.classList.add('hidden');
    el.detailView.classList.add('hidden');
    el.quizView.classList.add('hidden');
    if (el.askView) el.askView.classList.add('hidden');
    el.storyView.classList.remove('hidden');

    updateStoryTodayDateLabel();
    renderStoryCalendar();
    renderStoryArchive();
    setStorySubView('calendar');

    if (speakIntro) {
      const introText = t().storyCalendarIntro(formatTodayDate(state.lang));
      setStatus(introText);
      const ok = await say(introText);
      if (!ok || token !== state.actionId || state.view !== 'story') return;
    }
  }

  function renderStoryCalendar() {
    if (!el.storyCalendarGrid || !StoriesData) return;
    const ui = t();
    const days = StoriesData.getCurrentWeekCalendar(state.lang);
    el.storyCalendarGrid.innerHTML = '';

    days.forEach((day) => {
      const card = document.createElement('button');
      card.type = 'button';
      const statusClass = day.locked
        ? (day.status === 'tomorrow' ? 'is-locked is-tomorrow' : 'is-locked')
        : (day.status === 'today' ? 'is-today' : 'is-past');
      card.className = `calendar-day-card ${statusClass}`;

      const story = day.story;
      const startNode = story && story.nodes ? story.nodes[story.startNode || 'uvod'] : null;
      const pictureEmojis = (startNode && startNode.emojis) || (story && story.emoji) || '📖';
      const coverVisual = story && story.image
        ? `<img src="${story.image}" alt="" class="story-cover-img" loading="lazy" />`
        : `<span class="cal-picture-emojis">${pictureEmojis}</span>`;

      let badgeHtml = '';
      if (day.status === 'today') {
        badgeHtml = `<span class="cal-status-pill cal-pill-today">${ui.storyDayTodayTag}</span>`;
      } else if (day.status === 'past') {
        badgeHtml = `<span class="cal-status-pill cal-pill-past">${ui.storyDayPastTag}</span>`;
      } else if (day.status === 'tomorrow') {
        badgeHtml = `<span class="cal-status-pill cal-pill-locked">${ui.storyDayTomorrowTag}</span>`;
      } else {
        badgeHtml = `<span class="cal-status-pill cal-pill-locked">${ui.storyDayFutureTag}</span>`;
      }

      const lockOverlay = day.locked
        ? `<div class="cal-lock-note">${day.status === 'tomorrow' ? ui.storyDayLockedHint : ui.storyDayFutureHint(day.shortDate)}</div>`
        : '';

      card.innerHTML = `
        <div class="cal-day-top">
          <span class="cal-day-name">${day.dayName}</span>
          <span class="cal-day-date">${day.shortDate}</span>
        </div>
        <div class="cal-picture-box" aria-hidden="true">
          ${coverVisual}
          ${day.locked ? '<div class="cal-hatch-overlay"></div><span class="cal-lock-badge">🔒</span>' : ''}
        </div>
        <div class="cal-story-title">${story ? story.title : ''}</div>
        <div class="cal-day-footer">
          ${badgeHtml}
          ${lockOverlay}
        </div>
      `;

      if (day.locked) {
        card.disabled = true;
        card.setAttribute('aria-disabled', 'true');
        card.setAttribute(
          'aria-label',
          `${day.dayName} ${day.shortDate}, ${story ? story.title : ''}. ${day.status === 'tomorrow' ? ui.storyDayLockedHint : ui.storyDayFutureHint(day.shortDate)}`
        );
      } else {
        card.setAttribute('aria-label', `${day.dayName} ${day.shortDate}: ${story ? story.title : ''}`);
        card.addEventListener('click', () => {
          if (!story) return;
          state.storySelectedDateLabel = day.status === 'today'
            ? `${ui.storyTodayBadge} • ${day.dayName} (${day.shortDate})`
            : `📅 ${day.dayName} (${day.shortDate})`;
          startStory(story.id);
        });
      }

      el.storyCalendarGrid.appendChild(card);
    });
  }

  function renderStoryArchive() {
    if (!el.storyArchiveGrid || !StoriesData) return;
    const ui = t();
    const pastItems = StoriesData.getPastStoriesArchive(state.lang, 21);
    el.storyArchiveGrid.innerHTML = '';

    pastItems.forEach((item) => {
      const story = item.story;
      const startNode = story && story.nodes ? story.nodes[story.startNode || 'uvod'] : null;
      const pictureEmojis = (startNode && startNode.emojis) || (story && story.emoji) || '📖';
      const coverVisual = story && story.image
        ? `<img src="${story.image}" alt="" class="story-cover-img" loading="lazy" />`
        : `<span class="archive-fallback-emojis">${pictureEmojis}</span>`;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'archive-story-card';
      card.setAttribute('aria-label', `${item.dayName} ${item.shortDate}: ${story.title}`);
      card.innerHTML = `
        <div class="archive-cover-wrap" aria-hidden="true">
          ${coverVisual}
          <span class="archive-date-badge">📅 ${item.dayName} • ${item.shortDate}</span>
        </div>
        <div class="archive-body">
          <div class="archive-title">${story.title}</div>
          <div class="archive-sub">${story.subtitle || ''}</div>
          <div class="archive-footer">
            <span class="archive-play-pill">${ui.storyPlayBtn}</span>
          </div>
        </div>
      `;
      card.addEventListener('click', () => {
        state.storySelectedDateLabel = `📚 ${item.dayName} (${item.shortDate})`;
        startStory(story.id);
      });
      el.storyArchiveGrid.appendChild(card);
    });
  }

  async function startStory(storyId) {
    const list = StoriesData ? StoriesData.getStories(state.lang) : [];
    const target = list.find((s) => s.id === storyId);
    // Bezpečnostná poistka: budúca rozprávka sa nedá spustiť pred jej kalendárnym dňom
    if (!target || (StoriesData.isStoryUnlocked && !StoriesData.isStoryUnlocked(target))) {
      return;
    }

    nextActionId();
    audio.stopAll();
    speech.stopListening();
    speech.stopSpeaking();
    setMicUI(false);

    state.storyId = target.id;
    state.storyNodeId = target.startNode || 'uvod';
    setStorySubView('player');
    await renderCurrentStoryNode(true);
  }

  async function renderCurrentStoryNode(narrate = true) {
    const token = nextActionId();
    audio.stopAll();
    speech.stopListening();
    speech.stopSpeaking();
    setMicUI(false);

    const story = getActiveStoryObj();
    if (!story) return;
    const node = story.nodes[state.storyNodeId] || story.nodes[story.startNode];
    if (!node) return;

    el.storyBadge.textContent = state.storySelectedDateLabel || story.badge;
    el.storyChapter.textContent = node.chapter || '';
    el.storyTitle.textContent = `${story.emoji} ${story.title}`;

    if (story.image) {
      el.storySceneEmojis.innerHTML = `
        <div class="story-player-illust-wrap">
          <img src="${story.image}" alt="" class="story-player-illust" />
          <span class="story-player-emojis-pill">${node.emojis || story.emoji}</span>
        </div>
      `;
    } else {
      el.storySceneEmojis.textContent = node.emojis || story.emoji;
    }

    const segments = Array.isArray(node.segments) && node.segments.length
      ? node.segments
      : [{ text: node.text || '', soundAfter: node.soundId || null }];

    // Vykreslíme súvislý text kapitoly s jemnou ikonkou reproduktora pred úsekom, kde zaznie zvuk
    el.storyText.innerHTML = '';
    const segEls = [];
    segments.forEach((seg, idx) => {
      const span = document.createElement('span');
      span.className = 'story-seg';
      const sfxId = seg.soundBefore || seg.soundAfter;
      if (sfxId) {
        const sfxBadge = document.createElement('span');
        sfxBadge.className = 'story-inline-sfx';
        sfxBadge.setAttribute('aria-hidden', 'true');
        sfxBadge.textContent = '🔊 ';
        span.appendChild(sfxBadge);
      }
      span.appendChild(document.createTextNode(seg.text + (idx < segments.length - 1 ? ' ' : '')));
      el.storyText.appendChild(span);
      segEls.push(span);
    });

    el.storyQuestion.textContent = node.question || '';
    el.storyKbBox.classList.add('hidden');

    // Vykresli interaktívne možnosti (tlačidlá pre dotyk aj klávesy 1 a 2)
    el.storyChoices.innerHTML = '';
    const choices = node.choices || [];
    choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'story-choice-btn';
      btn.innerHTML = `<span class="theme-key-badge" aria-hidden="true">${idx + 1}</span><span>${choice.label}</span>`;
      btn.addEventListener('click', () => selectStoryChoice(choice));
      el.storyChoices.appendChild(btn);
    });

    if (!narrate) return;

    const allSounds = getSounds();

    // 1. Prečítame kapitolu po úsekoch — zvuk zaznie PRED príslušným slovom/vetou!
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const segEl = segEls[i];
      const sfxId = seg.soundBefore || seg.soundAfter;

      if (sfxId) {
        const soundItem = allSounds.find((s) => s.id === sfxId);
        if (soundItem) {
          if (segEl) segEl.classList.add('is-playing-sfx');
          await audio.playSoundItem(soundItem);
          if (segEl) segEl.classList.remove('is-playing-sfx');
          if (token !== state.actionId || state.view !== 'story') return;
          await new Promise((r) => setTimeout(r, 150));
          if (token !== state.actionId || state.view !== 'story') return;
        }
      }

      if (segEl) segEl.classList.add('is-speaking');
      if (seg.text) {
        const okSeg = await say(seg.text);
        if (segEl) segEl.classList.remove('is-speaking');
        if (!okSeg || token !== state.actionId || state.view !== 'story') return;
      } else if (segEl) {
        segEl.classList.remove('is-speaking');
      }
    }

    // 2. Po dočítaní príbehu prečítame otázku pre dieťa
    if (node.question) {
      const okQ = await say(node.question);
      if (!okQ || token !== state.actionId || state.view !== 'story') return;
    }

    // 3. Mikrofón sa zapne AŽ PO ÚPLNOM DOČÍTANÍ kapitoly a otázky, keď je na rade dieťa!
    if (state.autoListen && speech.sttSupported && state.view === 'story') {
      startVoiceListening(true);
    }
  }

  async function selectStoryChoice(choice) {
    if (!choice) return;
    const token = nextActionId();
    audio.stopAll();
    speech.stopListening();
    speech.stopSpeaking();
    setMicUI(false);

    audio.playSuccess();
    if (choice.reaction) {
      const ok = await say(choice.reaction);
      if (!ok || token !== state.actionId || state.view !== 'story') return;
    }
    if (choice.nextNode) {
      state.storyNodeId = choice.nextNode;
      await renderCurrentStoryNode(true);
    }
  }

  async function handleStoryVoiceInput(alternatives) {
    const story = getActiveStoryObj();
    if (!story) return;
    const node = story.nodes[state.storyNodeId];
    if (!node) return;
    const token = nextActionId();

    // 1. Ak sme na konci rozprávky, povel „ďalšia“ alebo „áno“ spustí nasledujúcu ODOMKNUTÚ rozprávku
    const cmd = matchVoiceCommand(alternatives, getThemes());
    if (node.isEnd && cmd && (cmd.type === 'next' || cmd.type === 'yes')) {
      const unlockedList = StoriesData.getStories(state.lang).filter((s) =>
        StoriesData.isStoryUnlocked ? StoriesData.isStoryUnlocked(s) : true
      );
      if (!unlockedList.length) return;
      const curIdx = unlockedList.findIndex((s) => s.id === story.id);
      const nextStory = unlockedList[(curIdx + 1) % unlockedList.length];
      state.storySelectedDateLabel = nextStory.badge;
      return startStory(nextStory.id);
    }

    // 2. Skontrolujeme, či si dieťa vybralo niektorú z ciest v príbehu
    const chosen = StoriesData.matchStoryChoice(alternatives, node.choices || [], normalizeText);
    if (chosen) {
      return selectStoryChoice(chosen);
    }

    // 3. Skontrolujeme RAG Knowledge Base (ak sa dieťa uprostred rozprávky opýtalo zvedavú otázku)
    const kbAnswer = StoriesData.queryKnowledgeBase(alternatives, state.lang, normalizeText);
    if (kbAnswer) {
      el.storyKbText.textContent = kbAnswer;
      el.storyKbBox.classList.remove('hidden');
      audio.playClick();
      const ok = await say(kbAnswer);
      if (!ok || token !== state.actionId) return;
      if (state.autoListen && speech.sttSupported && state.view === 'story') {
        startVoiceListening(true);
      }
      return;
    }

    // 3b. Výnimočný AI fallback (OpenAI + Cartesia hlas) pre úplne novú detskú otázku v rozprávke
    if (RagEngine && RagEngine.shouldAskRemoteAI && RagEngine.shouldAskRemoteAI(alternatives, state.lang, normalizeText)) {
      audio.playClick();
      setStatus(t().aiThinkingStatus);
      const aiHit = await RagEngine.askRemote(alternatives, { lang: state.lang });
      if (token !== state.actionId || state.view !== 'story') return;
      if (aiHit && aiHit.answer) {
        if (aiHit.voiceKey && speech.registerVoiceCache) {
          speech.registerVoiceCache(aiHit.voiceKey, aiHit.answer, aiHit.voiceDataUrl || aiHit.voiceUrl || null);
        }
        el.storyKbText.textContent = aiHit.answer;
        el.storyKbBox.classList.remove('hidden');
        audio.playClick();
        const ok = await say(aiHit.answer);
        if (!ok || token !== state.actionId) return;
        if (state.autoListen && speech.sttSupported && state.view === 'story') {
          startVoiceListening(true);
        }
        return;
      }
    }

    // 4. Ak sme nerozumeli, pripomenieme možnosti v aktuálnej kapitole
    audio.playTryAgain();
    if (node.choices && node.choices.length) {
      const opts = node.choices.map((c) => c.label.replace(/^[^\wÁ-ž]+/, '')).join(', ');
      const ok = await say(t().storyFallbackPrompt(opts));
      if (!ok || token !== state.actionId) return;
      if (state.autoListen && speech.sttSupported && state.view === 'story') {
        startVoiceListening(true);
      }
    } else {
      await say(node.question);
    }
  }

  // ==================== OPÝTAJ SA POČÚVAJKA (OTÁZKY A ODPOVEDE) ====================

  function renderAskSuggestions() {
    if (!el.askSuggestionsGrid) return;
    const samples = t().askSamples || [];
    el.askSuggestionsGrid.innerHTML = '';

    samples.forEach((sample) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ask-suggestion-chip';
      btn.innerHTML = `
        <span class="ask-suggestion-emoji" aria-hidden="true">${sample.emoji || '💡'}</span>
        <span>${sample.text}</span>
      `;
      btn.addEventListener('click', () => {
        if (!state.started) startApp(false);
        askPocuvajkoQuestion(sample.text);
      });
      el.askSuggestionsGrid.appendChild(btn);
    });
  }

  async function openAskView(speakIntro = true, theme = null) {
    const token = nextActionId();
    state.view = 'ask';
    hideGlobalKbAnswer();
    el.themesWrapper.classList.add('hidden');
    el.detailView.classList.add('hidden');
    el.quizView.classList.add('hidden');
    if (el.storyView) el.storyView.classList.add('hidden');
    if (el.askView) el.askView.classList.remove('hidden');

    if (el.askAnswerCard) el.askAnswerCard.classList.add('hidden');
    if (el.btnAskRepeat) el.btnAskRepeat.classList.add('hidden');
    renderAskSuggestions();

    const introText = (theme && theme.intro) || t().askIntroText;
    setStatus(introText);
    if (speakIntro) {
      const ok = await say(introText);
      if (!ok || token !== state.actionId || state.view !== 'ask') return;
      if (state.autoListen && speech.sttSupported) {
        startVoiceListening(true);
      }
    }
  }

  async function askPocuvajkoQuestion(questionText, alternativesOverride = null) {
    const token = nextActionId();
    audio.stopAll();
    speech.stopListening();
    speech.stopSpeaking();
    setMicUI(false);

    const ui = t();
    const cleanText = String(questionText || '').trim();
    const alts = Array.isArray(alternativesOverride) && alternativesOverride.length
      ? alternativesOverride
      : (cleanText ? [cleanText] : []);
    if (!alts.length) return;

    let hit = RagEngine
      ? RagEngine.query(alts, { lang: state.lang, normalizeFn: normalizeText })
      : null;

    if (!hit && RagEngine && RagEngine.remoteEndpoint) {
      const hasContent = alts.some((raw) => {
        const clean = normalizeText(raw);
        if (!clean || clean.length < 6) return false;
        const words = clean.split(' ').filter(Boolean);
        return words.length >= 2 && RagEngine._tokenize(clean, state.lang).some((w) => w.length >= 3);
      });
      if (hasContent) {
        audio.playClick();
        setStatus(ui.aiThinkingStatus);
        const aiHit = await RagEngine.askRemote(alts, { lang: state.lang });
        if (token !== state.actionId || state.view !== 'ask') return;
        if (aiHit && aiHit.answer) {
          if (aiHit.voiceKey && speech.registerVoiceCache) {
            speech.registerVoiceCache(aiHit.voiceKey, aiHit.answer, aiHit.voiceDataUrl || aiHit.voiceUrl || null);
          }
          hit = aiHit;
        }
      }
    }

    if (hit && hit.answer) {
      state.lastAskQuestion = cleanText || alts[0];
      state.lastAskTitle = hit.title || '';
      state.lastAskAnswer = hit.answer;

      if (el.askQuestionAsked) {
        el.askQuestionAsked.textContent = ui.askQuestionPrefix(state.lastAskQuestion);
      }
      if (el.askAnswerTitle) {
        el.askAnswerTitle.textContent = hit.title ? `💡 ${hit.title}` : ui.storyKbTitle;
      }
      if (el.askAnswerText) {
        el.askAnswerText.textContent = hit.answer;
      }
      if (el.askAnswerCard) el.askAnswerCard.classList.remove('hidden');
      if (el.btnAskRepeat) el.btnAskRepeat.classList.remove('hidden');

      console.info(`[Počúvajko Ask] Zdroj odpovede: ${hit.source || 'local-kb'} (${hit.id || ''})`);
      audio.playClick();
      const ok = await say(hit.answer);
      if (!ok || token !== state.actionId || state.view !== 'ask') return;
      return;
    }

    audio.playTryAgain();
    await say(ui.askDidNotUnderstandSpeech);
  }

  // ==================== HLASOVÉ ROZPOZNÁVANIE (STT) ====================

  function startVoiceListening(isAutoTrigger = false) {
    const ui = t();
    if (!speech.sttSupported) {
      audio.playTryAgain();
      el.micLabel.textContent = ui.micUnsupported;
      say(ui.micUnsupportedSpeech);
      return;
    }

    // Ak bolo spustenie automatické, no Počúvajko ešte rozpráva, mikrofón NEZAPÍNAME!
    if (isAutoTrigger && speech.isSpeaking()) {
      return;
    }

    if (speech.isListening) {
      speech.finishListening();
      setMicUI(false);
      return;
    }

    const wasSpeaking = speech.isSpeaking();
    audio.stopAll();
    speech.stopSpeaking();

    const launchRec = () => {
      if (speech.isSpeaking()) return;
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
    };

    if (wasSpeaking) {
      setTimeout(launchRec, 280);
    } else {
      launchRec();
    }
  }

  async function processSpokenAlternatives(alternatives) {
    const locThemes = getThemes();
    const locSounds = getSounds();

    // Ak sme v interaktívnej rozprávke, vyhodnotíme rozprávku prednostne!
    // (Aby slová z príbehu ako "do lesa", "prvá", "druhá" neprepli tému na Zvieratká.)
    if (state.view === 'story') {
      for (const raw of alternatives) {
        const clean = normalizeText(raw);
        if (/\b(domov|spat na temy|hlavna obrazovka|koniec rozpravky|home|back to topics)\b/.test(clean)) {
          return showHome(true);
        }
        if (/\b(zopakuj|este raz|znova|opakuj|repeat|again)\b/.test(clean)) {
          return renderCurrentStoryNode(true);
        }
      }
      return handleStoryVoiceInput(alternatives);
    }

    // Ak sme v sekcii Opýtaj sa Počúvajka, všetko okrem "domov" / "zopakuj" spracujeme ako otázku!
    if (state.view === 'ask') {
      for (const raw of alternatives) {
        const clean = normalizeText(raw);
        if (/\b(domov|spat na temy|hlavna obrazovka|home|back to topics)\b/.test(clean)) {
          return showHome(true);
        }
        if (/\b(zopakuj|este raz|znova|opakuj|repeat|again)\b/.test(clean)) {
          return say(state.lastAskAnswer || t().askIntroText);
        }
      }
      return askPocuvajkoQuestion(alternatives[0] || '', alternatives);
    }

    // 1. V hádanke alebo pri riešení otázky hádanky vyhodnotíme najskôr odpovede a povely
    const isQuizView = state.view === 'quiz';
    const isQuestion = !isQuizView && RagEngine && RagEngine.isQuestionIntent(alternatives, state.lang, normalizeText);
    const activeSoundId = state.view === 'detail' && state.activeSound ? state.activeSound.id : null;

    if (!isQuestion) {
      // Skontroluj hlasové povely (zopakuj, nápoveda, ďalšia, zmena témy)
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
          if (state.view === 'story') return renderCurrentStoryNode(true);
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

    // 2b. Ak dieťa položilo zvedavú otázku ("Prečo...", "Ako...", "Odkiaľ..."), vyriešime ju PRED zvukmi!
    if (isQuestion && RagEngine) {
      const ragHit = RagEngine.query(alternatives, {
        lang: state.lang,
        activeSoundId,
        normalizeFn: normalizeText
      });
      if (ragHit) {
        await presentGlobalKbAnswer(ragHit);
        return;
      }

      if (RagEngine.shouldAskRemoteAI && RagEngine.shouldAskRemoteAI(alternatives, state.lang, normalizeText)) {
        audio.playClick();
        setStatus(t().aiThinkingStatus);
        const activeSoundName = state.view === 'detail' && state.activeSound ? state.activeSound.name : null;
        const aiHit = await RagEngine.askRemote(alternatives, {
          lang: state.lang,
          activeSoundId,
          activeSoundName
        });
        if (aiHit && aiHit.answer) {
          if (aiHit.voiceKey && speech.registerVoiceCache) {
            speech.registerVoiceCache(aiHit.voiceKey, aiHit.answer, aiHit.voiceDataUrl || aiHit.voiceUrl || null);
          }
          await presentGlobalKbAnswer(aiHit);
          return;
        }
      }
    }

    // 3. Nájdeme zhodu medzi všetkými zvukmi (uprednostníme aktuálnu tému)
    const matched = matchSoundFromTranscripts(alternatives, locSounds, state.activeThemeId);

    if (matched) {
      hideGlobalKbAnswer();
      if (state.view !== 'detail' || state.activeThemeId !== matched.theme) {
        openTheme(matched.theme, false);
      }
      await playAndExplainSound(matched);
      return;
    }

    // 3b. Záložný lokálny KB pokus, aj keď otázka nezačínala opytovacím zámenom (napr. "bacily na rukách")
    if (RagEngine) {
      const ragFallback = RagEngine.query(alternatives, {
        lang: state.lang,
        activeSoundId,
        normalizeFn: normalizeText
      });
      if (ragFallback) {
        await presentGlobalKbAnswer(ragFallback);
        return;
      }
    }

    // 4. Nerozumel — priateľsky ponúkneme príklady z aktuálnej témy
    audio.playTryAgain();
    const samplePool = state.activeThemeId && state.activeThemeId !== 'quiz'
      ? locSounds.filter((s) => s.theme === state.activeThemeId)
      : locSounds;
    const examples = samplePool.slice(0, 3).map((s) => s.name).join(', ');
    await say(t().didNotUnderstand(examples));
  }

  // ==================== POMOCNÉ UI FUNKCIE ====================

  function hideGlobalKbAnswer() {
    if (el.globalKbBox) el.globalKbBox.classList.add('hidden');
  }

  async function presentGlobalKbAnswer(ragHit) {
    if (!ragHit || !ragHit.answer) return;
    const token = nextActionId();
    audio.stopAll();
    speech.stopListening();
    speech.stopSpeaking();
    setMicUI(false);

    if (el.globalKbTitle) {
      el.globalKbTitle.textContent = ragHit.title
        ? `💡 ${ragHit.title}`
        : t().storyKbTitle;
    }
    console.info(`[Počúvajko KB] Zdroj odpovede: ${ragHit.source || 'local-kb'} (${ragHit.id || ''})`);
    if (el.globalKbText) el.globalKbText.textContent = ragHit.answer;
    if (el.globalKbBox) el.globalKbBox.classList.remove('hidden');

    audio.playClick();
    const ok = await say(ragHit.answer);
    if (!ok || token !== state.actionId) return;
  }

  async function say(text) {
    state.isHoverSpeaking = false;
    setStatus(text);
    el.statusMascot.classList.add('talking');
    if (el.askMascot) el.askMascot.classList.add('talking');
    const completed = await speech.speak(text);
    el.statusMascot.classList.remove('talking');
    if (el.askMascot) el.askMascot.classList.remove('talking');
    return completed;
  }

  async function sayHover(text) {
    state.isHoverSpeaking = true;
    setStatus(text);
    el.statusMascot.classList.add('talking');
    const completed = await speech.speak(text);
    el.statusMascot.classList.remove('talking');
    if (state.isHoverSpeaking) state.isHoverSpeaking = false;
    return completed;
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
    if (el.askMascot) el.askMascot.classList.toggle('listening', listening);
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
    if (el.btnCloseGlobalKb) el.btnCloseGlobalKb.addEventListener('click', hideGlobalKbAnswer);

    el.btnBackThemes.addEventListener('click', () => showHome(true));
    el.btnBackFromQuiz.addEventListener('click', () => showHome(true));
    if (el.btnBackFromStory) el.btnBackFromStory.addEventListener('click', () => showHome(true));
    if (el.btnBackFromAsk) el.btnBackFromAsk.addEventListener('click', () => showHome(true));
    if (el.btnAskMic) el.btnAskMic.addEventListener('click', () => startVoiceListening());
    if (el.btnAskRepeat) {
      el.btnAskRepeat.addEventListener('click', () => {
        if (state.lastAskAnswer) say(state.lastAskAnswer);
      });
    }
    el.btnPrevThemes.addEventListener('click', () => changeThemePage(-1));
    el.btnNextThemes.addEventListener('click', () => changeThemePage(1));

    if (el.btnStoryTabCalendar) {
      el.btnStoryTabCalendar.addEventListener('click', () => {
        audio.playClick();
        updateStoryTodayDateLabel();
        renderStoryCalendar();
        setStorySubView('calendar');
      });
    }
    if (el.btnStoryTabArchive) {
      el.btnStoryTabArchive.addEventListener('click', () => {
        audio.playClick();
        updateStoryTodayDateLabel();
        renderStoryArchive();
        setStorySubView('archive');
      });
    }
    if (el.btnStoryBackCalendar) {
      el.btnStoryBackCalendar.addEventListener('click', () => {
        audio.playClick();
        updateStoryTodayDateLabel();
        renderStoryCalendar();
        setStorySubView('calendar');
      });
    }

    // Automatická kontrola polnoci: po zmene kalendárneho dňa sa hneď odomkne nová rozprávka
    setInterval(() => {
      if (!StoriesData) return;
      const nowKey = StoriesData.toDateKey();
      if (nowKey !== state.currentDateKey) {
        state.currentDateKey = nowKey;
        updateStoryTodayDateLabel();
        renderStoryCalendar();
        renderStoryArchive();
      }
    }, 30000);

    if (el.btnStoryRepeat) {
      el.btnStoryRepeat.addEventListener('click', () => renderCurrentStoryNode(true));
    }
    if (el.btnStoryMic) {
      el.btnStoryMic.addEventListener('click', () => startVoiceListening());
    }
    if (el.btnStoryRestart) {
      el.btnStoryRestart.addEventListener('click', () => startStory(state.storyId));
    }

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
      } else if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        if (state.view === 'story') {
          const story = getActiveStoryObj();
          const node = story && story.nodes[state.storyNodeId];
          const choice = node && node.choices && node.choices[Number(e.key) - 1];
          if (choice) selectStoryChoice(choice);
          return;
        }
        const visible = getVisibleThemes();
        const chosen = visible[Number(e.key) - 1];
        if (chosen) openTheme(chosen.id, true);
      } else if (e.key === 'ArrowRight' && state.view === 'themes') {
        changeThemePage(1);
      } else if (e.key === 'ArrowLeft' && state.view === 'themes') {
        changeThemePage(-1);
      } else if (e.key.toLowerCase() === 'r') {
        if (state.view === 'quiz') replayQuizSound();
        else if (state.view === 'story') renderCurrentStoryNode(true);
        else if (state.view === 'ask' && state.lastAskAnswer) say(state.lastAskAnswer);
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
