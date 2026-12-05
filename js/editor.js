/**
 * Počúvajko — Editor obsahu (správa tém, zvukov a vlastných MP3 bez písania kódu)
 */
(() => {
  const { AudioEngine, SpeechEngine, normalizeText } = window.Pocuvajko;
  const audio = new AudioEngine();
  const speech = new SpeechEngine();

  const EMOJI_PALETTE = [
    // Doprava a okolie
    '🚑', '🚒', '🚓', '🚗', '🚌', '🚜', '🚂', '✈️', '🚁', '🚢', '🚲', '🏍️',
    // Domácnosť a príroda
    '⏰', '🔔', '📞', '🚿', '🚽', '🧹', '⛈️', '🌧️', '🌬️', '🌊', '🔥', '🌲',
    // Zvieratká
    '🐶', '🐱', '🐮', '🐓', '🐔', '🐥', '🐑', '🐷', '🐴', '🐸', '🦉', '🐝',
    '🦆', '🪿', '🦁', '🐘', '🐵', '🐻', '🐺', '🦊', '🐰', '🐭', '🐦', '🐬',
    // Hudba a ľudia
    '🎹', '🥁', '🎸', '🎺', '🪈', '🎻', '🪗', '🎼', '👏', '😂', '👶', '🔊'
  ];

  const COLOR_PRESETS = [
    { name: 'Oranžová', gradient: 'linear-gradient(135deg, #FF9F1C 0%, #F76B1C 100%)', accent: '#FF9F1C' },
    { name: 'Tyrkysová', gradient: 'linear-gradient(135deg, #2EC4B6 0%, #1B9AAA 100%)', accent: '#2EC4B6' },
    { name: 'Fialová', gradient: 'linear-gradient(135deg, #9B5DE5 0%, #7B2CBF 100%)', accent: '#9B5DE5' },
    { name: 'Ružová', gradient: 'linear-gradient(135deg, #F15BB5 0%, #D90479 100%)', accent: '#F15BB5' },
    { name: 'Modrá', gradient: 'linear-gradient(135deg, #3A86FF 0%, #1D4ED8 100%)', accent: '#3A86FF' },
    { name: 'Zelená', gradient: 'linear-gradient(135deg, #22C55E 0%, #15803D 100%)', accent: '#22C55E' }
  ];

  let catalog = { version: 1, themes: [], sounds: [] };
  let availableSoundFiles = [];
  let hasLocalServer = false;
  let dirty = false;

  const el = {
    serverStatus: document.getElementById('server-status'),
    btnGenerateCartesia: document.getElementById('btn-generate-cartesia'),
    btnSaveServer: document.getElementById('btn-save-server'),
    btnDownloadJson: document.getElementById('btn-download-json'),
    toast: document.getElementById('toast'),

    tabSounds: document.getElementById('tab-sounds'),
    tabThemes: document.getElementById('tab-themes'),
    countSounds: document.getElementById('count-sounds'),
    countThemes: document.getElementById('count-themes'),
    panelSounds: document.getElementById('panel-sounds'),
    panelThemes: document.getElementById('panel-themes'),

    filterTheme: document.getElementById('filter-theme'),
    btnNewSound: document.getElementById('btn-new-sound'),
    soundsList: document.getElementById('sounds-list'),
    soundFormTitle: document.getElementById('sound-form-title'),
    soundForm: document.getElementById('sound-form'),
    sfOriginalId: document.getElementById('sf-original-id'),
    sfTheme: document.getElementById('sf-theme'),
    sfEmoji: document.getElementById('sf-emoji'),
    btnToggleEmojis: document.getElementById('btn-toggle-emojis'),
    sfEmojiPicker: document.getElementById('sf-emoji-picker'),
    sfName: document.getElementById('sf-name'),
    sfOno: document.getElementById('sf-ono'),
    sfSynonyms: document.getElementById('sf-synonyms'),
    sfFact: document.getElementById('sf-fact'),
    sfHint: document.getElementById('sf-hint'),
    sfAudioFile: document.getElementById('sf-audio-file'),
    sfUploadInput: document.getElementById('sf-upload-input'),
    btnPreviewSound: document.getElementById('btn-preview-sound'),
    btnDeleteSound: document.getElementById('btn-delete-sound'),

    btnNewTheme: document.getElementById('btn-new-theme'),
    themesList: document.getElementById('themes-list'),
    themeFormTitle: document.getElementById('theme-form-title'),
    themeForm: document.getElementById('theme-form'),
    tfOriginalId: document.getElementById('tf-original-id'),
    tfTitle: document.getElementById('tf-title'),
    tfEmoji: document.getElementById('tf-emoji'),
    btnToggleThemeEmojis: document.getElementById('btn-toggle-theme-emojis'),
    tfEmojiPicker: document.getElementById('tf-emoji-picker'),
    tfSubtitle: document.getElementById('tf-subtitle'),
    colorPresets: document.getElementById('color-presets'),
    tfGradient: document.getElementById('tf-gradient'),
    tfIntro: document.getElementById('tf-intro'),
    tfKeywords: document.getElementById('tf-keywords'),
    btnDeleteTheme: document.getElementById('btn-delete-theme')
  };

  function slugify(str) {
    return normalizeText(str).replace(/\s+/g, '-').slice(0, 32) || `polozka-${Date.now()}`;
  }

  let toastTimer = null;
  function showToast(msg, isError = false) {
    el.toast.textContent = msg;
    el.toast.classList.toggle('error', isError);
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), 3500);
  }

  function markDirty() {
    dirty = true;
    el.btnSaveServer.textContent = hasLocalServer ? '💾 Uložiť zmeny *' : '⬇️ Stiahnuť zmeny *';
  }

  async function init() {
    // Na verejnej doméne (pocuvajko.sk) je Editor uzamknutý — funguje výhradne u tvorcu na localhoste
    const isLocalCreator =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    if (!isLocalCreator) {
      document.body.innerHTML = `
        <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;background:#0f172a;color:#f8fafc;font-family:'Nunito',sans-serif;">
          <div style="max-width:480px;background:#1e293b;border:2px solid rgba(255,255,255,0.15);border-radius:20px;padding:36px 28px;">
            <div style="font-size:3.5rem;margin-bottom:12px;">🔒</div>
            <h1 style="font-size:1.6rem;margin-bottom:10px;">Editor obsahu je neverejný</h1>
            <p style="color:#94a3b8;margin-bottom:24px;">Správa tém, zvukov a rozprávok je dostupná výhradne pre autora projektu v lokálnom vývojovom prostredí.</p>
            <a href="index.html" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#10b981;color:#052e16;font-weight:800;text-decoration:none;">⬅️ Späť na Počúvajka</a>
          </div>
        </div>
      `;
      return;
    }

    renderColorPresets();
    renderEmojiPicker(el.sfEmojiPicker, el.sfEmoji);
    renderEmojiPicker(el.tfEmojiPicker, el.tfEmoji);
    await detectServer();
    await loadCatalog();
    await refreshSoundFiles();
    refreshAllViews();
    resetSoundForm();
    resetThemeForm();
    bindEvents();
  }

  async function detectServer() {
    if (window.location.protocol === 'file:') {
      hasLocalServer = false;
      el.serverStatus.textContent = '🟡 Lokálny súbor — zmeny uložte cez tlačidlo „Stiahnuť katalog.json“';
      return;
    }
    try {
      const res = await fetch('/api/ping');
      if (res.ok) {
        hasLocalServer = true;
        el.serverStatus.textContent = '🟢 Pripojené na lokálny server — zmeny sa ukladajú priamo do projektu';
        return;
      }
    } catch (_) {}
    hasLocalServer = false;
    el.serverStatus.textContent = '🟡 Statický režim — po úpravách stiahnite katalog.json';
  }

  async function loadCatalog() {
    try {
      const res = await fetch(`data/katalog.json?v=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        catalog = await res.json();
        return;
      }
    } catch (_) {}
    catalog = {
      version: 1,
      themes: JSON.parse(JSON.stringify(window.Pocuvajko.THEMES || [])),
      sounds: JSON.parse(JSON.stringify(window.Pocuvajko.SOUNDS || []))
    };
  }

  async function refreshSoundFiles() {
    if (!hasLocalServer) return;
    try {
      const res = await fetch('/api/sounds-list');
      if (res.ok) {
        const data = await res.json();
        availableSoundFiles = data.files || [];
      }
    } catch (_) {}
    renderSoundFilesDropdown();
  }

  function renderSoundFilesDropdown(selected = '') {
    const currentVal = selected || el.sfAudioFile.value;
    el.sfAudioFile.innerHTML = '<option value="">— Žiadny (použije sa vstavaný zvuk / online) —</option>';
    const allFiles = new Set(availableSoundFiles);
    if (currentVal) allFiles.add(currentVal);

    for (const f of [...allFiles].sort()) {
      const opt = document.createElement('option');
      opt.value = f;
      opt.textContent = `sounds/${f}`;
      if (f === currentVal) opt.selected = true;
      el.sfAudioFile.appendChild(opt);
    }
  }

  function refreshAllViews() {
    el.countSounds.textContent = String(catalog.sounds.length);
    el.countThemes.textContent = String(catalog.themes.length);
    renderThemeDropdowns();
    renderSoundsList();
    renderThemesList();
  }

  function renderThemeDropdowns() {
    const prevFilter = el.filterTheme.value;
    const prevFormTheme = el.sfTheme.value;

    el.filterTheme.innerHTML = '<option value="all">Všetky témy</option>';
    el.sfTheme.innerHTML = '';

    for (const t of catalog.themes) {
      if (t.isQuiz || t.isStory || t.isAsk || ['quiz', 'stories', 'ask'].includes(t.id)) continue;
      const opt1 = document.createElement('option');
      opt1.value = t.id;
      opt1.textContent = `${t.emoji} ${t.title}`;
      el.filterTheme.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = t.id;
      opt2.textContent = `${t.emoji} ${t.title}`;
      el.sfTheme.appendChild(opt2);
    }

    if (prevFilter) el.filterTheme.value = prevFilter;
    if (prevFormTheme) el.sfTheme.value = prevFormTheme;
  }

  function renderSoundsList() {
    const filter = el.filterTheme.value || 'all';
    const currentId = el.sfOriginalId.value;
    el.soundsList.innerHTML = '';

    const items = filter === 'all'
      ? catalog.sounds
      : catalog.sounds.filter((s) => s.theme === filter);

    for (const item of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `list-item${item.id === currentId ? ' selected' : ''}`;
      const theme = catalog.themes.find((t) => t.id === item.theme);
      btn.innerHTML = `
        <span class="item-emoji">${item.emoji || '🔊'}</span>
        <div class="item-meta">
          <div class="item-title">${item.name}</div>
          <div class="item-sub">${theme ? theme.title : item.theme} • ${item.onomatopoeia || ''}</div>
        </div>
        ${item.audioFile ? '<span class="item-badge">MP3</span>' : ''}
      `;
      btn.addEventListener('click', () => loadSoundIntoForm(item));
      el.soundsList.appendChild(btn);
    }
  }

  function renderThemesList() {
    const currentId = el.tfOriginalId.value;
    el.themesList.innerHTML = '';

    catalog.themes.forEach((theme, index) => {
      const row = document.createElement('div');
      row.className = `list-item${theme.id === currentId ? ' selected' : ''}`;
      const count = catalog.sounds.filter((s) => s.theme === theme.id).length;
      const subtitle = (theme.isQuiz || theme.id === 'quiz')
        ? 'Špeciálny režim hádanky'
        : `${count} zvukov • Strana ${Math.floor(index / 4) + 1}`;

      row.innerHTML = `
        <span class="item-emoji">${theme.emoji || '📂'}</span>
        <div class="item-meta">
          <div class="item-title">${theme.title}</div>
          <div class="item-sub">${subtitle}</div>
        </div>
        <div class="reorder-btns">
          <button type="button" class="mini-btn" title="Posunúť hore" data-move="-1">↑</button>
          <button type="button" class="mini-btn" title="Posunúť dole" data-move="1">↓</button>
        </div>
      `;

      row.addEventListener('click', (e) => {
        const moveBtn = e.target.closest('[data-move]');
        if (moveBtn) {
          e.stopPropagation();
          moveTheme(index, Number(moveBtn.dataset.move));
          return;
        }
        loadThemeIntoForm(theme);
      });

      el.themesList.appendChild(row);
    });
  }

  function moveTheme(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= catalog.themes.length) return;
    const [moved] = catalog.themes.splice(index, 1);
    catalog.themes.splice(target, 0, moved);
    markDirty();
    refreshAllViews();
  }

  function renderEmojiPicker(container, targetInput) {
    if (!container) return;
    container.innerHTML = '';
    for (const em of EMOJI_PALETTE) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emoji-choice';
      btn.textContent = em;
      btn.addEventListener('click', () => {
        targetInput.value = em;
        container.classList.add('hidden');
      });
      container.appendChild(btn);
    }
  }

  function renderColorPresets() {
    el.colorPresets.innerHTML = '';
    for (const preset of COLOR_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'color-swatch';
      btn.title = preset.name;
      btn.style.background = preset.gradient;
      btn.dataset.gradient = preset.gradient;
      btn.addEventListener('click', () => selectColorPreset(preset.gradient));
      el.colorPresets.appendChild(btn);
    }
  }

  function selectColorPreset(gradient) {
    el.tfGradient.value = gradient;
    el.colorPresets.querySelectorAll('.color-swatch').forEach((b) => {
      b.classList.toggle('active', b.dataset.gradient === gradient);
    });
  }

  // ==================== FORMULÁR ZVUKU ====================

  function resetSoundForm() {
    el.sfOriginalId.value = '';
    el.soundFormTitle.textContent = 'Pridať nový zvuk';
    el.sfEmoji.value = '🦁';
    el.sfName.value = '';
    el.sfOno.value = '';
    el.sfSynonyms.value = '';
    el.sfFact.value = '';
    el.sfHint.value = '';
    renderSoundFilesDropdown('');
    el.btnDeleteSound.classList.add('hidden');
    renderSoundsList();
  }

  function loadSoundIntoForm(item) {
    el.sfOriginalId.value = item.id;
    el.soundFormTitle.textContent = `Upraviť: ${item.emoji || ''} ${item.name}`;
    el.sfTheme.value = item.theme;
    el.sfEmoji.value = item.emoji || '🔊';
    el.sfName.value = item.name || '';
    el.sfOno.value = item.onomatopoeia || '';
    el.sfSynonyms.value = (item.synonyms || []).join(', ');
    el.sfFact.value = item.fact || '';
    el.sfHint.value = item.hint || '';
    renderSoundFilesDropdown(item.audioFile || '');
    el.btnDeleteSound.classList.remove('hidden');
    renderSoundsList();
  }

  function saveSoundForm(e) {
    e.preventDefault();
    const origId = el.sfOriginalId.value;
    const name = el.sfName.value.trim();
    const synonyms = el.sfSynonyms.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const existing = origId ? catalog.sounds.find((s) => s.id === origId) : null;
    const id = existing ? existing.id : uniqueId(slugify(name), catalog.sounds);

    const updated = {
      id,
      theme: el.sfTheme.value,
      name,
      emoji: el.sfEmoji.value.trim() || '🔊',
      onomatopoeia: el.sfOno.value.trim(),
      synonyms,
      audioFile: el.sfAudioFile.value.trim(),
      audioUrls: existing ? (existing.audioUrls || []) : [],
      synthType: existing ? (existing.synthType || '') : '',
      fact: el.sfFact.value.trim(),
      hint: el.sfHint.value.trim()
    };

    if (existing) {
      const idx = catalog.sounds.findIndex((s) => s.id === origId);
      catalog.sounds[idx] = updated;
      showToast(`Zvuk „${name}“ bol upravený. Nezabudnite kliknúť Uložiť do Počúvajka!`);
    } else {
      catalog.sounds.push(updated);
      showToast(`Nový zvuk „${name}“ bol pridaný. Kliknite na „Uložiť do Počúvajka“!`);
    }

    el.sfOriginalId.value = id;
    el.btnDeleteSound.classList.remove('hidden');
    markDirty();
    refreshAllViews();
  }

  // ==================== FORMULÁR TÉMY ====================

  function resetThemeForm() {
    el.tfOriginalId.value = '';
    el.themeFormTitle.textContent = 'Pridať novú tému';
    el.tfTitle.value = '';
    el.tfEmoji.value = '🦁';
    el.tfSubtitle.value = '';
    el.tfIntro.value = '';
    el.tfKeywords.value = '';
    selectColorPreset(COLOR_PRESETS[4].gradient);
    el.btnDeleteTheme.classList.add('hidden');
    renderThemesList();
  }

  function loadThemeIntoForm(theme) {
    el.tfOriginalId.value = theme.id;
    el.themeFormTitle.textContent = `Upraviť tému: ${theme.emoji || ''} ${theme.title}`;
    el.tfTitle.value = theme.title || '';
    el.tfEmoji.value = theme.emoji || '📂';
    el.tfSubtitle.value = theme.subtitle || '';
    el.tfIntro.value = theme.intro || '';
    el.tfKeywords.value = (theme.voiceKeywords || []).join(', ');
    selectColorPreset(theme.bgGradient || COLOR_PRESETS[0].gradient);
    // Hádanku nedovolíme omylom zmazať
    el.btnDeleteTheme.classList.toggle('hidden', Boolean(theme.isQuiz || theme.id === 'quiz'));
    renderThemesList();
  }

  function saveThemeForm(e) {
    e.preventDefault();
    const origId = el.tfOriginalId.value;
    const title = el.tfTitle.value.trim();
    const existing = origId ? catalog.themes.find((t) => t.id === origId) : null;
    const id = existing ? existing.id : uniqueId(slugify(title), catalog.themes);

    const gradient = el.tfGradient.value || COLOR_PRESETS[0].gradient;
    const preset = COLOR_PRESETS.find((p) => p.gradient === gradient) || COLOR_PRESETS[0];

    const updated = {
      id,
      ...(existing && existing.isQuiz ? { isQuiz: true } : {}),
      title,
      subtitle: el.tfSubtitle.value.trim(),
      emoji: el.tfEmoji.value.trim() || '📂',
      accent: preset.accent,
      bgGradient: gradient,
      intro: el.tfIntro.value.trim(),
      voiceKeywords: el.tfKeywords.value.split(',').map((s) => s.trim()).filter(Boolean)
    };

    if (existing) {
      const idx = catalog.themes.findIndex((t) => t.id === origId);
      catalog.themes[idx] = updated;
      showToast(`Téma „${title}“ bola upravená.`);
    } else {
      // Vložíme pred Hádanku, ak je na konci
      const quizIdx = catalog.themes.findIndex((t) => t.isQuiz || t.id === 'quiz');
      if (quizIdx >= 0) catalog.themes.splice(quizIdx, 0, updated);
      else catalog.themes.push(updated);
      showToast(`Nová téma „${title}“ bola pridaná!`);
    }

    el.tfOriginalId.value = id;
    markDirty();
    refreshAllViews();
  }

  function uniqueId(base, list) {
    let candidate = base;
    let n = 2;
    while (list.some((x) => x.id === candidate)) {
      candidate = `${base}-${n++}`;
    }
    return candidate;
  }

  // ==================== UKLADANIE A NAHRÁVANIE MP3 ====================

  async function saveToServer() {
    if (!hasLocalServer) {
      downloadCatalogJson();
      return;
    }
    try {
      const res = await fetch('/api/katalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(catalog)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Nepodarilo sa uložiť.');
      dirty = false;
      el.btnSaveServer.textContent = '💾 Uložiť do Počúvajka';
      showToast(`✅ Uložené! (${data.themes} tém, ${data.sounds} zvukov) — obnovte Počúvajka.`);
    } catch (err) {
      showToast(`Chyba ukladania: ${err.message}`, true);
    }
  }

  function downloadCatalogJson() {
    const blob = new Blob([JSON.stringify(catalog, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'katalog.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('⬇️ Súbor katalog.json bol stiahnutý. Uložte ho do priečinka data/.');
  }

  async function handleUploadMp3(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!hasLocalServer) {
      showToast('Pre priame nahratie MP3 spustite aplikáciu cez spusti-pocuvajka.bat (localhost).', true);
      return;
    }

    try {
      const buf = await file.arrayBuffer();
      const res = await fetch(`/api/upload-sound?name=${encodeURIComponent(file.name)}`, {
        method: 'POST',
        body: buf
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Chyba nahrávania.');
      await refreshSoundFiles();
      renderSoundFilesDropdown(data.filename);
      showToast(`✅ Zvuk „${data.filename}“ bol uložený do priečinka sounds/!`);
    } catch (err) {
      showToast(`Chyba nahrávania: ${err.message}`, true);
    } finally {
      e.target.value = '';
    }
  }

  // ==================== UDALOSTI ====================

  function bindEvents() {
    el.tabSounds.addEventListener('click', () => {
      el.tabSounds.classList.add('active');
      el.tabThemes.classList.remove('active');
      el.panelSounds.classList.remove('hidden');
      el.panelThemes.classList.add('hidden');
    });

    el.tabThemes.addEventListener('click', () => {
      el.tabThemes.classList.add('active');
      el.tabSounds.classList.remove('active');
      el.panelThemes.classList.remove('hidden');
      el.panelSounds.classList.add('hidden');
    });

    el.filterTheme.addEventListener('change', renderSoundsList);
    el.btnNewSound.addEventListener('click', resetSoundForm);
    el.soundForm.addEventListener('submit', saveSoundForm);
    el.sfUploadInput.addEventListener('change', handleUploadMp3);

    if (el.btnToggleEmojis) {
      el.btnToggleEmojis.addEventListener('click', () => {
        el.sfEmojiPicker.classList.toggle('hidden');
      });
    }
    if (el.btnToggleThemeEmojis) {
      el.btnToggleThemeEmojis.addEventListener('click', () => {
        el.tfEmojiPicker.classList.toggle('hidden');
      });
    }

    el.btnPreviewSound.addEventListener('click', async () => {
      const orig = catalog.sounds.find((s) => s.id === el.sfOriginalId.value);
      const previewItem = {
        id: el.sfOriginalId.value || 'preview',
        audioFile: el.sfAudioFile.value,
        audioUrls: orig ? orig.audioUrls : [],
        synthType: orig ? orig.synthType : ''
      };
      await audio.playSoundItem(previewItem);
      if (el.sfFact.value.trim()) {
        await speech.speak(el.sfFact.value.trim());
      }
    });

    el.btnDeleteSound.addEventListener('click', () => {
      const id = el.sfOriginalId.value;
      if (!id) return;
      catalog.sounds = catalog.sounds.filter((s) => s.id !== id);
      markDirty();
      refreshAllViews();
      resetSoundForm();
      showToast('Zvuk bol odstránený zo zoznamu.');
    });

    el.btnNewTheme.addEventListener('click', resetThemeForm);
    el.themeForm.addEventListener('submit', saveThemeForm);

    el.btnDeleteTheme.addEventListener('click', () => {
      const id = el.tfOriginalId.value;
      if (!id) return;
      catalog.themes = catalog.themes.filter((t) => t.id !== id);
      markDirty();
      refreshAllViews();
      resetThemeForm();
      showToast('Téma bola odstránená.');
    });

    el.btnSaveServer.addEventListener('click', saveToServer);
    el.btnDownloadJson.addEventListener('click', downloadCatalogJson);
    if (el.btnGenerateCartesia) {
      el.btnGenerateCartesia.addEventListener('click', generateAllCartesiaVoices);
    }

    window.addEventListener('beforeunload', (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  async function generateAllCartesiaVoices() {
    if (!hasLocalServer) {
      showToast('Pre generovanie hlasov cez Cartesia spustite lokálny server (localhost:3456).', true);
      return;
    }

    // Zozbierame všetky slovenské vety z katalógu, rozhrania a rozprávok
    const phrases = new Set();
    const { I18N, StoriesData } = window.Pocuvajko;
    if (I18N && I18N.UI && I18N.UI.sk) {
      const ui = I18N.UI.sk;
      [ui.welcomeSpeech, ui.quizListenSpeech, ui.quizReplaySpeech, ui.langSwitchedSpeech, ui.testTtsSpeech, ui.micNoSpeechSpeech, ui.micErrorSpeech].forEach((t) => {
        if (t) phrases.add(t);
      });
    }

    for (const th of catalog.themes) {
      if (th.intro) phrases.add(th.intro);
    }

    for (const s of catalog.sounds) {
      if (s.fact) phrases.add(s.fact);
      if (s.hint) {
        phrases.add(`Tu je nápoveda: ${s.hint}`);
        phrases.add(`Takmer! Skús ešte raz. Tu máš nápovedu: ${s.hint} Zopakujem ti zvuk.`);
      }
      if (s.fact) {
        phrases.add(`Výborne, šikovný si! Uhádol si! ${s.fact} Chceš ďalšiu hádanku?`);
        phrases.add(`Nevadí, nabudúce to určite uhádneš! ${s.fact}`);
      }
    }

    if (StoriesData) {
      const skStories = StoriesData.getStories('sk');
      for (const st of skStories) {
        for (const node of Object.values(st.nodes)) {
          const full = node.question ? `${node.text} ${node.question}` : node.text;
          phrases.add(full);
          if (node.choices) {
            for (const c of node.choices) {
              if (c.reaction) phrases.add(c.reaction);
            }
          }
        }
      }
      const kbList = StoriesData.KNOWLEDGE_BASE && StoriesData.KNOWLEDGE_BASE.sk ? StoriesData.KNOWLEDGE_BASE.sk : [];
      for (const entry of kbList) {
        if (entry.answer) phrases.add(entry.answer);
      }
    }

    const list = [...phrases].filter(Boolean);
    el.btnGenerateCartesia.disabled = true;
    let generated = 0;
    let cached = 0;

    try {
      for (let i = 0; i < list.length; i++) {
        el.btnGenerateCartesia.textContent = `🎙️ Generujem (${i + 1}/${list.length})...`;
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: list[i], lang: 'sk' })
        });
        const data = await res.json();
        if (!data.ok) {
          showToast(`⚠️ Cartesia: ${data.message || 'Skontrolujte CARTESIA_API_KEY v súbore .env'}`, true);
          el.btnGenerateCartesia.disabled = false;
          el.btnGenerateCartesia.textContent = '🎙️ Vygenerovať hlasy (Cartesia)';
          return;
        }
        if (data.cached) cached += 1;
        else generated += 1;
      }
      showToast(`✅ Hotovo! Nové hlasy: ${generated}, už uložené v cache: ${cached} (spolu ${list.length} MP3 vo voices/).`);
    } catch (err) {
      showToast(`Chyba pri generovaní hlasov: ${err.message}`, true);
    } finally {
      el.btnGenerateCartesia.disabled = false;
      el.btnGenerateCartesia.textContent = '🎙️ Vygenerovať hlasy (Cartesia)';
    }
  }

  init();
})();
