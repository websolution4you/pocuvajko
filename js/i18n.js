/**
 * Počúvajko — Dvojjazyčný slovník (Slovenčina + Angličtina pre MŠ)
 */
(() => {
  window.Pocuvajko = window.Pocuvajko || {};

  const UI = {
    sk: {
      pageTitle: 'Počúvajko — Zvukový kamarát pre detičky',
      welcomeTitle: 'Ahoj! Som Počúvajko',
      welcomeDesc: 'Zvuková pomôcka pre detičky v materskej škole. Počúva detský hlas, prehráva známe zvuky a rozpráva o nich krátke príbehy.',
      startBtn: 'Spustiť Počúvajka',
      welcomeHint: 'Tip: Môžete stlačiť aj kláves <strong>Medzerník</strong> alebo <strong>Enter</strong>.',
      brandSub: 'Zvukový kamarát pre MŠ',
      contrastBtn: 'Vysoký kontrast',
      teacherBtn: 'Pre učiteľku',
      heroGreeting: 'Ahoj, som Počúvajko! 👂✨',
      initialStatus: 'Načúvam, čo mi povieš! Vyber si jednu z tém alebo stlač mikrofón a povedz, aký zvuk chceš počuť.',
      welcomeSpeech: 'Ahoj! Som Počúvajko. Vyber si jednu zo štyroch veľkých tém, alebo stlač mikrofón a povedz mi, aký zvuk chceš počuť!',
      backToThemes: 'Späť na témy',
      repeatSound: 'Zopakovať zvuk',
      askAnother: 'Povedať ďalší',
      prevThemes: 'Predchádzajúce témy',
      nextThemes: 'Ďalšie témy',
      pageIndicator: (p, t) => `Strana ${p} z ${t}`,
      quizTitle: '❓ Zvuková hádanka',
      quizPrompt: 'Počúvaj pozorne... kto alebo čo robí takto?',
      quizFeedbackPrompt: 'Stlač medzerník alebo mikrofón a povedz odpoveď!',
      quizReplay: 'Zopakovať zvuk',
      quizHintBtn: 'Nápoveda',
      quizRevealBtn: 'Prezradiť',
      quizNextBtn: 'Ďalšia hádanka',
      quizListenSpeech: 'Počúvaj pozorne! Kto alebo čo robí takto?',
      quizReplaySpeech: 'Zopakujem zvuk hádanky. Počúvaj pozorne!',
      quizHintPrefix: '💡 Nápoveda:',
      quizHintSpeech: (h) => `Tu je nápoveda: ${h}`,
      quizRevealPrompt: (n) => `Bolo to: ${n}!`,
      quizRevealSpeech: (f) => `Nevadí, nabudúce to určite uhádneš! ${f}`,
      quizCorrectPrompt: (n) => `Výborne! Je to ${n}! ⭐`,
      quizCorrectSpeech: (f) => `Výborne, šikovný si! Uhádol si! ${f} Chceš ďalšiu hádanku?`,
      quizTryAgainPrefix: 'Skús ešte raz! 💡 Nápoveda:',
      quizTryAgainSpeech: (h) => `Takmer! Skús ešte raz. Tu máš nápovedu: ${h} Zopakujem ti zvuk.`,
      storyMainHeading: '📖 Rozprávky na každý deň',
      storyTodayBadge: '⭐ Dnešná rozprávka',
      storyCalendarTab: 'Kalendár týždňa',
      storyArchiveTab: 'Archív rozprávok',
      storyArchiveHeading: '📚 Archív rozprávok z predošlých dní',
      storyArchiveSubtitle: 'Vyber si ktorúkoľvek rozprávku z predchádzajúcich dní a vypočuj si ju znova.',
      storyBackCalendarBtn: 'Späť na kalendár',
      storyTodayLabel: (formattedDate) => `📅 Dnes je ${formattedDate}`,
      storyDayTodayTag: '⭐ DNES',
      storyDayPastTag: '▶️ Prehrať',
      storyDayTomorrowTag: '🔒 Po polnoci',
      storyDayFutureTag: '🔒 Čoskoro',
      storyDayLockedHint: 'Odomkne sa po polnoci',
      storyDayFutureHint: (dateStr) => `Odomkne sa ${dateStr}`,
      storyPlayBtn: '▶️ Prehrať rozprávku',
      storyCalendarIntro: () => 'Vitaj v kalendári rozprávok na každý deň! Vyber si dnešnú rozprávku alebo si vypočuj príbeh z predchádzajúcich dní.',
      storyQuestionLabel: '🗣️ Otázka pre teba (odpovedz hlasom alebo ťukni):',
      storyKbTitle: '💡 Múdra odpoveď Počúvajka:',
      aiThinkingStatus: '🤔 Premýšľam nad tvojou otázkou...',
      storyRepeatBtn: 'Zopakovať kapitolu',
      storyMicBtn: 'Odpovedať hlasom',
      storyRestartBtn: 'Od začiatku',
      storyFallbackPrompt: (opts) => `Skús povedať napríklad: ${opts}.`,
      askMainHeading: '👂✨ Opýtaj sa Počúvajka',
      askTileHint: 'Kľudne sa ma opýtaj na všetko, čo ťa zaujíma — napríklad prečo má zebra pásy alebo prečo z nebíčka sneží!',
      themeTileHints: {
        animals: 'Vypočuj si, ako šteká psík, mňauká mačička, reve lev alebo kikiríka kohútik!',
        around: 'Spoznávaj zvuky hasičov, vláčika, lietadla, búrky, zvončeka či hodín!',
        instruments: 'Počúvaj krásne tóny klavíra, gitary, flauty, trúbky, bubna aj organu!',
        quiz: 'Pozorne počúvaj tajomný zvuk, uhádni hlasom čo to bolo a zbieraj hviezdičky!',
        stories: 'Každý deň ťa čaká nová hovorená rozprávka, v ktorej sám rozhodneš, ako pokračuje!',
        ask: 'Kľudne sa ma opýtaj na všetko, čo ťa zaujíma — napríklad prečo má zebra pásy alebo prečo z nebíčka sneží!'
      },
      askStageTitle: 'Opýtaj sa ma na čokoľvek!',
      askIntroText: 'Kľudne sa ma opýtaj na všetko, čo ťa zaujíma! Napríklad prečo má zebra pásy, alebo prečo z nebíčka sneží.',
      askMicBtn: 'Opýtať sa hlasom',
      askRepeatBtn: 'Zopakovať odpoveď',
      askQuestionPrefix: (q) => `🗣️ Tvoja otázka: „${q}“`,
      askSuggestionsHeading: '💡 Skús sa opýtať napríklad (ťukni alebo povedz):',
      askDidNotUnderstandSpeech: 'Skús sa ma opýtať celú otázku, napríklad prečo má zebra pásy, alebo prečo z nebíčka sneží.',
      askSamples: [
        { emoji: '🦓', text: 'Prečo má zebra bielo-čierne pásy?' },
        { emoji: '❄️', text: 'Prečo z nebíčka sneží?' },
        { emoji: '🦒', text: 'Prečo má žirafa dlhý krk?' },
        { emoji: '🌈', text: 'Ako vzniká dúha?' },
        { emoji: '🦉', text: 'Prečo sova nespí v noci?' },
        { emoji: '🚢', text: 'Prečo sa loď nepotopí?' }
      ],
      micIdle: 'Stlač a povedz zvuk (Medzerník)',
      micListening: 'Počúvam ťa... hovor nahlas!',
      micUnsupported: '⚠️ V tomto prehliadači mikrofón nejde (otvor v Safari/Chrome)',
      micUnsupportedSpeech: 'Tvoj prehliadač nepodporuje mikrofón. Vyber si zvuk ťuknutím na veľkú kartu.',
      micListeningStatus: 'Počúvam ťa! Povedz nahlas, aký zvuk chceš počuť...',
      micHeardPrefix: (t) => `Počul som: „${t}“`,
      micInterimPrefix: (t) => `Počúvam: „${t}“`,
      micNotAllowedBtn: '⚠️ Povoľ mikrofón a Diktovanie (HTTPS)',
      micNotAllowedStatus: 'Prosím, povoľte mikrofón v prehliadači (a na iPhone zapnite Diktovanie v Nastaveniach klávesnice).',
      micNotAllowedSpeech: 'Prosím, povoľ mikrofón v prehliadači.',
      micNoSpeechBtn: '🎤 Nič som nepočul — ťukni a skús znova',
      micNoSpeechSpeech: 'Nič som nepočul. Skús povedať nahlas ešte raz.',
      micErrorBtn: (e) => `🎤 Skús ťuknúť ešte raz (${e})`,
      micErrorSpeech: 'Prepáč, dobre som nerozumel. Skús to prosím ešte raz.',
      didNotUnderstand: (ex) => `Prepáč, to som dobre nepočul. Skús povedať napríklad ${ex}.`,
      listeningPrefix: (n, o) => `Počúvaj: ${n} (${o})`,
      homeSpeech: (names) => `Sme na hlavnej obrazovke. Máme tu témy: ${names}.`,
      pageSpeech: (p, t, names) => `Strana ${p} z ${t}. Sú tu témy: ${names}.`,
      themeLabel: (k, title, sub) => `Téma ${k}: ${title}. ${sub}`,
      themeHoverSpeech: (title, hint) => `${title}! ${hint}`,
      langSwitchedSpeech: 'Prepínam Počúvajka do slovenčiny!',
      // Panel pre učiteľku
      teacherTitle: '👩‍🏫 Panel pre učiteľku',
      voiceHeading: 'Hlas a tempo reči (TTS)',
      voiceLabel: 'Výber hlasu (SK + EN):',
      rateLabel: 'Rýchlosť rozprávania:',
      autoListenLabel: 'Automaticky zapnúť mikrofón po výbere témy a v hádanke',
      testTtsBtn: '🔊 Otestovať hlas',
      testTtsSpeech: 'Ahoj! Som Počúvajko. Takto znie môj hlas pri rozprávaní deťom.',
      sttHeading: 'Stav mikrofónu (STT)',
      shortcutsHeading: 'Klávesové skratky (pre prácu bez pozerania)',
      manageHeading: 'Správa tém a zvukov',
      manageNote: 'Chcete pridať nové témy, zvieratká alebo vlastné MP3 zvuky bez písania kódu? Otvorte jednoduchý Editor obsahu.',
      manageBtn: '✏️ Otvoriť Editor obsahu',
      dictHeading: 'Slovník rozpoznávaných slov (kliknutím otestujete)',
      dictNote: 'Počúvajko rozumie aj detským zdrobneninám a citoslovciam (napr. <em>havo, hav-hav, mňau, hú-há, tik-tak</em>).'
    },
    en: {
      pageTitle: 'Počúvajko — Sound Buddy for Kids',
      welcomeTitle: 'Hello! I am Počúvajko',
      welcomeDesc: 'An interactive audio helper for kindergarten kids. It listens to your voice, plays familiar sounds, and tells short fun stories.',
      startBtn: 'Start Počúvajko',
      welcomeHint: 'Tip: You can also press <strong>Space</strong> or <strong>Enter</strong>.',
      brandSub: 'Sound Buddy for Kids',
      contrastBtn: 'High Contrast',
      teacherBtn: 'For Teacher',
      heroGreeting: 'Hello, I am Počúvajko! 👂✨',
      initialStatus: 'I am listening! Pick a topic or press the microphone button and say which sound you want to hear.',
      welcomeSpeech: 'Hello! I am Počúvajko. Pick one of the four big topics, or press the microphone and tell me which sound you want to hear!',
      backToThemes: 'Back to topics',
      repeatSound: 'Play again',
      askAnother: 'Say another',
      prevThemes: 'Previous topics',
      nextThemes: 'More topics',
      pageIndicator: (p, t) => `Page ${p} of ${t}`,
      quizTitle: '❓ Sound Quiz',
      quizPrompt: 'Listen carefully... who or what makes this sound?',
      quizFeedbackPrompt: 'Press Space or the microphone button and say your answer!',
      quizReplay: 'Play sound again',
      quizHintBtn: 'Hint',
      quizRevealBtn: 'Show answer',
      quizNextBtn: 'Next riddle',
      quizListenSpeech: 'Listen carefully! Who or what makes this sound?',
      quizReplaySpeech: 'Let me play the riddle sound again. Listen carefully!',
      quizHintPrefix: '💡 Hint:',
      quizHintSpeech: (h) => `Here is a hint: ${h}`,
      quizRevealPrompt: (n) => `It was: ${n}!`,
      quizRevealSpeech: (f) => `No worries, you will guess it next time! ${f}`,
      quizCorrectPrompt: (n) => `Great job! It is ${n}! ⭐`,
      quizCorrectSpeech: (f) => `Awesome! You guessed it! ${f} Want to try another riddle?`,
      quizTryAgainPrefix: 'Try again! 💡 Hint:',
      quizTryAgainSpeech: (h) => `Almost! Try one more time. Here is a hint: ${h} Let me play it again.`,
      storyMainHeading: '📖 Daily Fairy Tales',
      storyTodayBadge: '⭐ Today’s Story',
      storyCalendarTab: 'Weekly Calendar',
      storyArchiveTab: 'Story Archive',
      storyArchiveHeading: '📚 Archive of Previous Days',
      storyArchiveSubtitle: 'Pick any fairy tale from previous days and listen to it again.',
      storyBackCalendarBtn: 'Back to calendar',
      storyTodayLabel: (formattedDate) => `📅 Today is ${formattedDate}`,
      storyDayTodayTag: '⭐ TODAY',
      storyDayPastTag: '▶️ Play',
      storyDayTomorrowTag: '🔒 After midnight',
      storyDayFutureTag: '🔒 Coming soon',
      storyDayLockedHint: 'Unlocks after midnight',
      storyDayFutureHint: (dateStr) => `Unlocks on ${dateStr}`,
      storyPlayBtn: '▶️ Play story',
      storyCalendarIntro: () => 'Welcome to the Daily Story Calendar! Pick today’s fairy tale or listen to any story from previous days.',
      storyQuestionLabel: '🗣️ Question for you (answer by voice or tap):',
      storyKbTitle: '💡 Počúvajko’s Smart Answer:',
      aiThinkingStatus: '🤔 Thinking about your question...',
      storyRepeatBtn: 'Repeat chapter',
      storyMicBtn: 'Answer by voice',
      storyRestartBtn: 'Start over',
      storyFallbackPrompt: (opts) => `Try saying for example: ${opts}.`,
      askMainHeading: '👂✨ Ask Počúvajko',
      askTileHint: 'Feel free to ask me anything you are curious about — for example why a zebra has stripes or why it snows!',
      themeTileHints: {
        animals: 'Listen to how a puppy barks, a kitten meows, a lion roars, or a rooster crows!',
        around: 'Explore the sounds of fire trucks, trains, airplanes, storms, doorbells, and clocks!',
        instruments: 'Enjoy the lovely sounds of the piano, guitar, flute, trumpet, drum, and pipe organ!',
        quiz: 'Listen closely to the mystery sound, guess what made it, and collect stars!',
        stories: 'Every day brings a new spoken fairy tale where you decide what happens next!',
        ask: 'Feel free to ask me anything you are curious about — for example why a zebra has stripes or why it snows!'
      },
      askStageTitle: 'Ask me anything!',
      askIntroText: 'Feel free to ask me anything you are curious about! For example, why a zebra has stripes, or why it snows from the sky.',
      askMicBtn: 'Ask by voice',
      askRepeatBtn: 'Repeat answer',
      askQuestionPrefix: (q) => `🗣️ Your question: "${q}"`,
      askSuggestionsHeading: '💡 Try asking for example (tap or say):',
      askDidNotUnderstandSpeech: 'Try asking me a full question, for example why a zebra has stripes, or why it snows from the sky.',
      askSamples: [
        { emoji: '❄️', text: 'Why does it snow from the sky?' },
        { emoji: '🌈', text: 'How is a rainbow made?' },
        { emoji: '🦉', text: 'Why are owls awake at night?' },
        { emoji: '🚢', text: 'Why does a ship float?' },
        { emoji: '🧼', text: 'Why wash hands?' },
        { emoji: '🚑', text: 'Why do ambulances have sirens?' }
      ],
      micIdle: 'Tap and say a sound (Space)',
      micListening: 'Listening... speak loud and clear!',
      micUnsupported: '⚠️ Microphone not supported here (try Safari/Chrome)',
      micUnsupportedSpeech: 'Your browser does not support voice input. Tap any big card to hear its sound.',
      micListeningStatus: 'I am listening! Tell me which sound you want to hear...',
      micHeardPrefix: (t) => `I heard: "${t}"`,
      micInterimPrefix: (t) => `Listening: "${t}"`,
      micNotAllowedBtn: '⚠️ Allow microphone (HTTPS)',
      micNotAllowedStatus: 'Please allow microphone access in your browser settings.',
      micNotAllowedSpeech: 'Please allow microphone access in your browser.',
      micNoSpeechBtn: '🎤 I heard nothing — tap to try again',
      micNoSpeechSpeech: 'I did not hear anything. Please tap and try again.',
      micErrorBtn: (e) => `🎤 Tap to try again (${e})`,
      micErrorSpeech: 'Sorry, I did not catch that. Please try again.',
      didNotUnderstand: (ex) => `Sorry, I did not catch that. Try saying ${ex}.`,
      listeningPrefix: (n, o) => `Listen: ${n} (${o})`,
      homeSpeech: (names) => `We are on the home screen. Topics are: ${names}.`,
      pageSpeech: (p, t, names) => `Page ${p} of ${t}. Topics are: ${names}.`,
      themeLabel: (k, title, sub) => `Topic ${k}: ${title}. ${sub}`,
      themeHoverSpeech: (title, hint) => `${title}! ${hint}`,
      langSwitchedSpeech: 'Hello! Let us practice English sounds together!',
      // Teacher panel
      teacherTitle: '👩‍🏫 Teacher Panel',
      voiceHeading: 'Voice & Speech Rate (TTS)',
      voiceLabel: 'Select voice (SK + EN):',
      rateLabel: 'Speaking speed:',
      autoListenLabel: 'Automatically turn on microphone after picking a topic or riddle',
      testTtsBtn: '🔊 Test voice',
      testTtsSpeech: 'Hello! I am Počúvajko. This is how my English voice sounds for the children.',
      sttHeading: 'Microphone status (STT)',
      shortcutsHeading: 'Keyboard shortcuts (eyes-free control)',
      manageHeading: 'Manage topics and sounds',
      manageNote: 'Want to add new topics, animals, or your own MP3 files without coding? Open the Content Editor.',
      manageBtn: '✏️ Open Content Editor',
      dictHeading: 'Recognized words dictionary (tap to test)',
      dictNote: 'Počúvajko understands kids words and animal sounds too (e.g. <em>doggy, woof, meow, moo, choo-choo</em>).'
    }
  };

  const THEMES_EN = {
    animals: {
      title: 'Animals',
      subtitle: 'On the farm and in the woods',
      intro: 'You picked Animals! Tell me which animal you want to hear. For example, a dog, a cat, or a cow.',
      voiceKeywords: ['animal', 'animals', 'farm', 'forest', 'woods', 'one', 'first']
    },
    around: {
      title: 'Sounds Around Us',
      subtitle: 'Transport, weather and home',
      intro: 'You picked Sounds Around Us! Tell me what you want to hear. For example, fire truck, train, rain, or alarm clock.',
      voiceKeywords: ['around', 'transport', 'cars', 'city', 'weather', 'world', 'two', 'second']
    },
    instruments: {
      title: 'Musical Instruments',
      subtitle: 'Let us play a song',
      intro: 'You picked Musical Instruments! Tell me what to play. For example, piano, drum, guitar, or flute.',
      voiceKeywords: ['music', 'musical', 'instrument', 'instruments', 'song', 'three', 'third']
    },
    quiz: {
      title: 'Sound Quiz',
      subtitle: 'Guess what you hear!',
      intro: 'Hooray, let us play the Sound Quiz! Listen carefully and tell me who or what made the sound.',
      voiceKeywords: ['quiz', 'riddle', 'game', 'guess', 'four', 'fourth']
    },
    stories: {
      title: 'Story of the Day',
      subtitle: 'Talk with the fairy tale!',
      intro: 'Welcome to the Story of the Day! Listen to the fairy tale, and when I ask a question, tell me how the story should continue.',
      voiceKeywords: ['story', 'stories', 'fairy', 'tale', 'book', 'five', 'fifth']
    },
    ask: {
      title: 'Ask Počúvajko',
      subtitle: 'Ask anything you are curious about!',
      intro: 'Feel free to ask me anything you are curious about! For example, why a zebra has stripes, or why it snows from the sky.',
      voiceKeywords: ['ask', 'question', 'questions', 'curious', 'six', 'sixth']
    }
  };

  const SOUNDS_EN = {
    pes: {
      name: 'Dog',
      onomatopoeia: 'Woof-woof!',
      synonyms: ['dog', 'doggy', 'puppy', 'woof', 'bark', 'ruff', 'hound'],
      fact: 'That was a dog! A dog is a friendly pet. It guards the house, wags its tail, and says woof-woof.',
      hint: 'It has four paws, wags its happy tail, and barks woof-woof.'
    },
    macka: {
      name: 'Cat',
      onomatopoeia: 'Meow-meow!',
      synonyms: ['cat', 'kitty', 'kitten', 'meow', 'purr', 'pussycat'],
      fact: 'That was a cat! A cat has soft fur, loves to cuddle, and purrs when it is happy.',
      hint: 'This furry pet has whiskers, loves milk, and says meow.'
    },
    krava: {
      name: 'Cow',
      onomatopoeia: 'Moooo!',
      synonyms: ['cow', 'moo', 'cattle', 'calf', 'bull'],
      fact: 'That was a cow! A cow grazes on green meadows and gives us healthy white milk.',
      hint: 'It is a big farm animal on the meadow that gives us milk.'
    },
    kohut: {
      name: 'Rooster',
      onomatopoeia: 'Cock-a-doodle-doo!',
      synonyms: ['rooster', 'cock', 'crow'],
      fact: 'That was a rooster! A rooster wakes up early in the morning and wakes up the whole farm.',
      hint: 'This bird has a red comb and wakes up the farm every morning.'
    },
    sliepocka: {
      name: 'Hen',
      onomatopoeia: 'Cluck-cluck!',
      synonyms: ['hen', 'chicken', 'chick', 'cluck', 'egg', 'eggs'],
      fact: 'That was a hen! The hen walks around the farmyard, pecks little grains, takes care of her fluffy yellow chicks, and lays healthy eggs for us.',
      hint: 'This farm bird pecks grains in the yard, clucks, and lays eggs for us.'
    },
    sliepka: {
      name: 'Hen',
      onomatopoeia: 'Cluck-cluck!',
      synonyms: ['hen', 'chicken', 'chick', 'cluck', 'egg', 'eggs'],
      fact: 'That was a hen! The hen walks around the farmyard, pecks little grains, takes care of her fluffy yellow chicks, and lays healthy eggs for us.',
      hint: 'This farm bird pecks grains in the yard, clucks, and lays eggs for us.'
    },
    konik: {
      name: 'Horse',
      onomatopoeia: 'Neigh, clip-clop!',
      synonyms: ['horse', 'pony', 'foal', 'neigh', 'gallop', 'clip clop'],
      fact: 'That was a horse! A horse has a beautiful mane, loves to gallop fast across the meadow, and its hooves go clip-clop.',
      hint: 'It is a tall strong animal with a flowing mane that gallops fast and says neigh.'
    },
    kon: {
      name: 'Horse',
      onomatopoeia: 'Neigh, clip-clop!',
      synonyms: ['horse', 'pony', 'foal', 'neigh', 'gallop', 'clip clop'],
      fact: 'That was a horse! A horse has a beautiful mane, loves to gallop fast across the meadow, and its hooves go clip-clop.',
      hint: 'It is a tall strong animal with a flowing mane that gallops fast and says neigh.'
    },
    ovecka: {
      name: 'Sheep',
      onomatopoeia: 'Baaaa!',
      synonyms: ['sheep', 'lamb', 'baa', 'ram'],
      fact: 'That was a sheep! A sheep has a warm curly coat of wool used to make cozy sweaters.',
      hint: 'It is a white fluffy animal whose wool makes warm sweaters.'
    },
    zaba: {
      name: 'Frog',
      onomatopoeia: 'Ribbit-ribbit!',
      synonyms: ['frog', 'toad', 'ribbit', 'croak'],
      fact: 'That was a green frog! A frog lives near the pond, sits on lily pads, and jumps high.',
      hint: 'It is a small green animal that lives by the water and jumps high.'
    },
    sova: {
      name: 'Owl',
      onomatopoeia: 'Hoo-hoo!',
      synonyms: ['owl', 'hoot', 'bird'],
      fact: 'That was a wise owl! An owl sleeps during the day and flies through the woods at night.',
      hint: 'It is a night bird with big eyes that says hoo-hoo.'
    },
    vcielka: {
      name: 'Bee',
      onomatopoeia: 'Bzzz-bzzz!',
      synonyms: ['bee', 'bumblebee', 'buzz', 'honey', 'wasp'],
      fact: 'That was a busy bee! A bee flies from flower to flower and makes sweet golden honey.',
      hint: 'It is a yellow and black insect that buzzes and makes honey.'
    },
    hasici: {
      name: 'Fire Truck',
      onomatopoeia: 'Nee-naw, nee-naw!',
      synonyms: ['fire', 'firetruck', 'fire truck', 'firefighters', 'siren'],
      fact: 'That was a fire truck! Firefighters use a loud siren so everyone clears the way when they hurry to help.',
      hint: 'It is a big red truck with a loud siren that puts out fires.'
    },
    vlak: {
      name: 'Train',
      onomatopoeia: 'Choo-choo!',
      synonyms: ['train', 'choo', 'locomotive', 'railway'],
      fact: 'That was a train! A train rides on long iron tracks, pulls many wagons, and whistles choo-choo.',
      hint: 'It rides on railway tracks, pulls wagons, and blows its whistle.'
    },
    auto: {
      name: 'Car',
      onomatopoeia: 'Beep-beep!',
      synonyms: ['car', 'auto', 'horn', 'beep', 'honk', 'bus'],
      fact: 'That was a car! A car has four wheels, takes us to kindergarten or on trips, and honks beep-beep.',
      hint: 'It has four wheels and a steering wheel, and takes us on trips.'
    },
    lietadlo: {
      name: 'Airplane',
      onomatopoeia: 'Whoooosh!',
      synonyms: ['plane', 'airplane', 'aeroplane', 'jet', 'fly', 'flight'],
      fact: 'That was an airplane! An airplane has big wings, flies high above the clouds, and takes people far away.',
      hint: 'It has big wings and flies high in the sky among the clouds.'
    },
    dazd: {
      name: 'Rain & Thunder',
      onomatopoeia: 'Drip-drop, boom!',
      synonyms: ['rain', 'storm', 'thunder', 'lightning', 'weather', 'water'],
      fact: 'That was rain and thunder! Rain waters the flowers and trees so they can grow big and strong.',
      hint: 'It falls from the clouds, waters flowers, and we use an umbrella.'
    },
    budik: {
      name: 'Alarm Clock',
      onomatopoeia: 'Tick-tock, ring!',
      synonyms: ['clock', 'alarm', 'watch', 'tick', 'tock', 'ring'],
      fact: 'That was an alarm clock! Clocks go tick-tock and wake us up in the morning for a brand new day.',
      hint: 'It goes tick-tock and rings in the morning to wake us up.'
    },
    zvoncek: {
      name: 'Doorbell',
      onomatopoeia: 'Ding-dong!',
      synonyms: ['bell', 'doorbell', 'ding', 'dong', 'door'],
      fact: 'That was a doorbell! When friends or the postman arrive, they press the bell and it rings ding-dong.',
      hint: 'It rings ding-dong when visitors arrive at the front door.'
    },
    telefon: {
      name: 'Telephone',
      onomatopoeia: 'Ring-ring!',
      synonyms: ['phone', 'telephone', 'mobile', 'call', 'ring', 'hello'],
      fact: 'That was a telephone! With a phone we can talk to grandma, grandpa, or mom even when they are far away.',
      hint: 'It rings when someone wants to call us and say hello.'
    },
    sanitka: {
      name: 'Ambulance',
      onomatopoeia: 'Wee-woo, wee-woo!',
      synonyms: ['ambulance', 'hospital', 'doctor', 'paramedic', 'emergency'],
      fact: 'That was an ambulance! Paramedics and doctors hurry inside to help sick people and take them to the hospital.',
      hint: 'It is a white rescue car with flashing lights that takes sick people to the hospital.'
    },
    lod: {
      name: 'Ship',
      onomatopoeia: 'Toot-toot, splash!',
      synonyms: ['ship', 'boat', 'sail', 'sailboat', 'captain', 'sea', 'ocean', 'water', 'horn'],
      fact: 'That was a big ship! A ship sails across rivers and the wide blue sea, and its captain blows a deep horn before setting sail.',
      hint: 'It sails on rivers and the sea, has a captain, and blows a loud deep horn.'
    },
    sprcha: {
      name: 'Shower',
      onomatopoeia: 'Shhhh-splash!',
      synonyms: ['shower', 'bath', 'bathroom', 'wash', 'soap', 'bubbles', 'water'],
      fact: 'That was a shower in the bathroom! Warm water from the shower washes us with soap from head to toe so we stay clean and healthy.',
      hint: 'It is in the bathroom, warm water flows from it like gentle rain, and we wash under it with soap.'
    },
    smiech: {
      name: 'Laughter',
      onomatopoeia: 'Ha-ha-ha, hee-hee!',
      synonyms: ['laugh', 'laughter', 'laughing', 'giggle', 'happy', 'smile', 'funny', 'haha'],
      fact: 'That was cheerful laughter! When we are in a great mood, play with friends, or hear a funny joke, we laugh ha-ha-ha.',
      hint: 'You hear this happy sound when we feel joyful or hear something really funny.'
    },
    lev: {
      name: 'Lion',
      onomatopoeia: 'Roar-grrr!',
      synonyms: ['lion', 'roar', 'king', 'mane'],
      fact: 'That was a lion, the king of animals! A lion has a big golden mane and a loud roar.',
      hint: 'It is the king of animals with a big golden mane that roars loudly.'
    },
    slon: {
      name: 'Elephant',
      onomatopoeia: 'Pawoo-toot!',
      synonyms: ['elephant', 'trunk', 'tusks'],
      fact: 'That was a big elephant! An elephant uses its long trunk to drink water and trumpet loudly.',
      hint: 'It is the largest land animal with a long trunk and big ears.'
    },
    kacka: {
      name: 'Duck',
      onomatopoeia: 'Quack-quack!',
      synonyms: ['duck', 'duckling', 'quack', 'pond'],
      fact: 'That was a little duck! Ducks love swimming in ponds and calling their ducklings quack-quack.',
      hint: 'It swims on the pond, has an orange bill, and says quack-quack.'
    },
    prasiatko: {
      name: 'Piggy',
      onomatopoeia: 'Oink-oink!',
      synonyms: ['pig', 'piggy', 'piglet', 'oink', 'snout'],
      fact: 'That was a pink piggy! A piggy has a curly tail and a round snout and says oink-oink.',
      hint: 'It is pink, has a curly tail and round snout, and says oink-oink.'
    },
    koza: {
      name: 'Goat',
      onomatopoeia: 'Maaa-baaa!',
      synonyms: ['goat', 'kid', 'bleat', 'horns'],
      fact: 'That was a goat! Goats love climbing hills and give us healthy milk.',
      hint: 'It has small horns and a beard, loves jumping, and bleats.'
    },
    vlk: {
      name: 'Wolf',
      onomatopoeia: 'Awoooo!',
      synonyms: ['wolf', 'howl', 'forest', 'moon'],
      fact: 'That was a forest wolf! Wolves live in packs and howl at night to talk to each other.',
      hint: 'It looks like a big wild dog in the forest and howls at the moon.'
    },
    kukulienka: {
      name: 'Cuckoo',
      onomatopoeia: 'Cuckoo-cuckoo!',
      synonyms: ['cuckoo', 'bird', 'spring'],
      fact: 'That was a cuckoo bird! In spring, its cheerful cuckoo call tells us warm days have arrived.',
      hint: 'It is a forest bird that sings cuckoo-cuckoo in spring.'
    },
    macko: {
      name: 'Bear',
      onomatopoeia: 'Grrr-brum!',
      synonyms: ['bear', 'teddy', 'honey', 'forest'],
      fact: 'That was a brown bear! Bears love sweet honey and berries and sleep through the winter.',
      hint: 'It is big and furry, loves honey and berries, and sleeps all winter.'
    },
    opica: {
      name: 'Monkey',
      onomatopoeia: 'Ooh-ooh-aah-aah!',
      synonyms: ['monkey', 'ape', 'banana', 'jungle'],
      fact: 'That was a playful monkey! Monkeys swing from tree to tree and love eating bananas.',
      hint: 'It swings in jungle trees, has a long tail, and loves yellow bananas.'
    },
    delfin: {
      name: 'Dolphin',
      onomatopoeia: 'Click-chirp, splash!',
      synonyms: ['dolphin', 'sea', 'ocean', 'jump'],
      fact: 'That was a friendly dolphin! Dolphins live in the sea, leap over waves, and whistle to each other.',
      hint: 'It lives in the sea, jumps high over waves, and whistles cheerfully.'
    },
    policia: {
      name: 'Police Car',
      onomatopoeia: 'Nee-naw, nee-naw!',
      synonyms: ['police', 'cop', 'siren', 'car'],
      fact: 'That was a police car! Police officers keep our streets and neighborhoods safe.',
      hint: 'It has flashing blue and red lights and keeps people safe in the city.'
    },
    motorka: {
      name: 'Motorcycle',
      onomatopoeia: 'Vroom-vroom!',
      synonyms: ['motorcycle', 'motorbike', 'bike', 'vroom', 'helmet'],
      fact: 'That was a fast motorcycle! Riders always wear a strong helmet for safety.',
      hint: 'It has two wheels, a fast engine, and the rider wears a helmet.'
    },
    bicykel: {
      name: 'Bicycle',
      onomatopoeia: 'Ring-ring!',
      synonyms: ['bicycle', 'bike', 'bell', 'ring', 'pedal'],
      fact: 'That was a bicycle bell! Cyclists ring their bell to let people know they are passing by.',
      hint: 'It has two wheels, pedals, and a little metal bell on the handlebars.'
    },
    helikoptera: {
      name: 'Helicopter',
      onomatopoeia: 'Whop-whop-whop!',
      synonyms: ['helicopter', 'chopper', 'rotor', 'fly'],
      fact: 'That was a helicopter! Its spinning blades let it lift straight up into the sky.',
      hint: 'It flies in the sky with big spinning blades on top.'
    },
    vietor: {
      name: 'Wind',
      onomatopoeia: 'Whoooosh!',
      synonyms: ['wind', 'breeze', 'blow', 'kite', 'weather'],
      fact: 'That was the blowing wind! Wind moves tree leaves, pushes clouds, and lifts kites in autumn.',
      hint: 'We cannot see it, but we feel it on our cheeks and it lifts kites.'
    },
    potok: {
      name: 'Stream',
      onomatopoeia: 'Babble-splash!',
      synonyms: ['stream', 'brook', 'creek', 'river', 'water'],
      fact: 'That was a clear forest stream! Water dances over smooth pebbles where animals come to drink.',
      hint: 'It flows over pebbles in the forest and animals drink from it.'
    },
    hodiny: {
      name: 'Cuckoo Clock',
      onomatopoeia: 'Tick-tock, cuckoo!',
      synonyms: ['clock', 'cuckoo clock', 'tick', 'tock', 'chime'],
      fact: 'That was a cuckoo clock on the wall! Every hour a tiny wooden bird pops out.',
      hint: 'It hangs on the wall, goes tick-tock, and a little bird pops out every hour.'
    },
    dvere: {
      name: 'Door Knock',
      onomatopoeia: 'Knock-knock!',
      synonyms: ['door', 'knock', 'knocking', 'tap'],
      fact: 'Someone knocked on the door: knock-knock! We always knock politely before entering a room.',
      hint: 'You hear knock-knock when someone politely asks to come inside.'
    },
    potlesk: {
      name: 'Applause',
      onomatopoeia: 'Clap-clap-clap!',
      synonyms: ['applause', 'clap', 'clapping', 'bravo'],
      fact: 'That was big applause! We clap our hands when we enjoy a song or want to praise someone.',
      hint: 'We do this with our hands to praise someone for a great song or show.'
    },
    vysavac: {
      name: 'Vacuum Cleaner',
      onomatopoeia: 'Vrrrr-shhh!',
      synonyms: ['vacuum', 'cleaner', 'clean', 'carpet'],
      fact: 'That was a vacuum cleaner! It helps us clean crumbs and dust from the carpet at home.',
      hint: 'It hums loudly at home while cleaning dust from the carpet.'
    },
    klavir: {
      name: 'Piano',
      onomatopoeia: 'Plink-plank!',
      synonyms: ['piano', 'keyboard', 'keys'],
      fact: 'That was a piano! A piano has black and white keys. When we tap them with our fingers, it plays lovely songs.',
      hint: 'It is a big musical instrument with black and white keys.'
    },
    bubon: {
      name: 'Drum',
      onomatopoeia: 'Boom-boom-bang!',
      synonyms: ['drum', 'drums', 'boom', 'beat'],
      fact: 'That was a drum! We tap a drum with sticks or hands to keep a happy rhythm boom-boom-bang.',
      hint: 'We tap it with sticks or hands and it goes boom-boom.'
    },
    gitara: {
      name: 'Guitar',
      onomatopoeia: 'Strum-strum!',
      synonyms: ['guitar', 'strings', 'strum'],
      fact: 'That was a guitar! A guitar is made of wood and has strings that play gentle chords when we strum them.',
      hint: 'It has a wooden body and six strings that we strum with our fingers.'
    },
    trubka: {
      name: 'Trumpet',
      onomatopoeia: 'Ta-ta-taa!',
      synonyms: ['trumpet', 'horn', 'fanfare', 'brass'],
      fact: 'That was a shiny golden trumpet! We blow into it to play a grand royal fanfare.',
      hint: 'It is a shiny golden instrument you blow into for a royal fanfare.'
    },
    flauta: {
      name: 'Flute',
      onomatopoeia: 'Too-loo-loo!',
      synonyms: ['flute', 'whistle', 'pipe'],
      fact: 'That was a flute! A flute has little holes for your fingers and sounds sweet like a singing bird.',
      hint: 'You blow into it, cover small holes with your fingers, and it sounds like a bird.'
    },
    xylofon: {
      name: 'Xylophone',
      onomatopoeia: 'Ting-ting-ting!',
      synonyms: ['xylophone', 'chimes', 'bars'],
      fact: 'That was a xylophone! A xylophone has colorful bars from big to small that chime when tapped with a mallet.',
      hint: 'It has colorful bars you tap with a small stick to make a cheerful chime.'
    },
    organ: {
      name: 'Pipe Organ',
      onomatopoeia: 'Laaa, grand!',
      synonyms: ['organ', 'pipe organ', 'pipes', 'church', 'cathedral'],
      fact: 'That was a grand pipe organ! The organ is the largest musical instrument with tall pipes through which air flows, playing solemn music in churches and concert halls.',
      hint: 'It is a giant musical instrument with tall pipes that plays grand music in a church or concert hall.'
    }
  };

  function getUI(lang) {
    return UI[lang] || UI.sk;
  }

  function localizeTheme(theme, lang) {
    if (lang !== 'en') return theme;
    const en = THEMES_EN[theme.id];
    if (!en) {
      return {
        ...theme,
        title: theme.titleEn || theme.title,
        subtitle: theme.subtitleEn || theme.subtitle,
        intro: theme.introEn || theme.intro
      };
    }
    return {
      ...theme,
      title: en.title,
      subtitle: en.subtitle,
      intro: en.intro,
      voiceKeywords: [...(en.voiceKeywords || []), ...(theme.voiceKeywords || [])]
    };
  }

  function localizeSound(sound, lang) {
    if (lang !== 'en') return sound;
    const en = SOUNDS_EN[sound.id];
    if (!en) {
      return {
        ...sound,
        name: sound.nameEn || sound.name,
        fact: sound.factEn || sound.fact,
        hint: sound.hintEn || sound.hint
      };
    }
    return {
      ...sound,
      name: en.name,
      onomatopoeia: en.onomatopoeia,
      synonyms: [...(en.synonyms || []), ...(sound.synonyms || [])],
      fact: en.fact,
      hint: en.hint
    };
  }

  window.Pocuvajko.I18N = { UI, getUI, localizeTheme, localizeSound };
})();
