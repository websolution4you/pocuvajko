/**
 * Počúvajko — Katalóg tém a zvukov (automaticky synchronizované z data/katalog.json)
 */
(() => {
  window.Pocuvajko = window.Pocuvajko || {};
  window.Pocuvajko.THEMES = [
  {
    "id": "animals",
    "title": "Zvieratká",
    "subtitle": "Na dvore aj v lese",
    "emoji": "🐶",
    "accent": "#FF9F1C",
    "bgGradient": "linear-gradient(135deg, #FF9F1C 0%, #F76B1C 100%)",
    "intro": "Vybral si tému Zvieratká! Povedz mi, ktoré zvieratko chceš počuť. Napríklad psík, mačička alebo kravička.",
    "voiceKeywords": [
      "zvierat",
      "farma",
      "les",
      "jedna",
      "prva"
    ]
  },
  {
    "id": "around",
    "title": "Zvuky okolo nás",
    "subtitle": "Doprava, počasie a dom",
    "emoji": "🚒",
    "accent": "#2EC4B6",
    "bgGradient": "linear-gradient(135deg, #2EC4B6 0%, #1B9AAA 100%)",
    "intro": "Vybral si tému Zvuky okolo nás! Povedz mi, čo chceš počuť. Napríklad hasiči, vláčik, dážď alebo budík.",
    "voiceKeywords": [
      "okolo",
      "doprava",
      "auta",
      "svet",
      "mesto",
      "pocasie",
      "dva",
      "druha"
    ]
  },
  {
    "id": "instruments",
    "title": "Hudobné nástroje",
    "subtitle": "Zahráme si pesničku",
    "emoji": "🎹",
    "accent": "#9B5DE5",
    "bgGradient": "linear-gradient(135deg, #9B5DE5 0%, #7B2CBF 100%)",
    "intro": "Vybral si tému Hudobné nástroje! Povedz mi, na čom mám zahrať. Napríklad klavír, bubon, gitara alebo flauta.",
    "voiceKeywords": [
      "hudb",
      "nastroj",
      "muzik",
      "pesnick",
      "tri",
      "tretia"
    ]
  },
  {
    "id": "quiz",
    "isQuiz": true,
    "title": "Zvuková hádanka",
    "subtitle": "Hádaj, čo počuješ!",
    "emoji": "❓",
    "accent": "#F15BB5",
    "bgGradient": "linear-gradient(135deg, #F15BB5 0%, #D90479 100%)",
    "intro": "Hurá, zahráme si zvukovú hádanku! Počúvaj pozorne zvuk a povedz mi, kto alebo čo to bolo.",
    "voiceKeywords": [
      "hadank",
      "kviz",
      "hra",
      "hadaj",
      "hadat",
      "styri",
      "stvrta"
    ]
  },
  {
    "id": "stories",
    "title": "Rozprávka na každý deň",
    "subtitle": "Rozprávaj sa s Počúvajkom!",
    "emoji": "📖",
    "accent": "#FF9F1C",
    "bgGradient": "linear-gradient(135deg, #3A86FF 0%, #4361EE 100%)",
    "intro": "Vitaj v Rozprávke na každý deň! Počúvaj príbeh a keď sa ťa niečo opýtam, povedz mi do mikrofónu, ako má rozprávka pokračovať.",
    "voiceKeywords": [
      "rozpravk",
      "pribeh",
      "knih",
      "citaj",
      "pat",
      "piata"
    ]
  },
  {
    "id": "ask",
    "isAsk": true,
    "title": "Opýtaj sa Počúvajka",
    "subtitle": "Spýtaj sa na čokoľvek, čo ťa zaujíma!",
    "emoji": "👂",
    "accent": "#10B981",
    "bgGradient": "linear-gradient(135deg, #10B981 0%, #047857 100%)",
    "intro": "Kľudne sa ma opýtaj na všetko, čo ťa zaujíma! Napríklad prečo má zebra pásy, alebo prečo z nebíčka sneží.",
    "voiceKeywords": [
      "opytaj",
      "spytaj",
      "otazk",
      "poradna",
      "sest",
      "siesta"
    ]
  }
];
  window.Pocuvajko.SOUNDS = [
  {
    "id": "pes",
    "theme": "animals",
    "name": "Psík",
    "emoji": "🐶",
    "onomatopoeia": "Hav-hav!",
    "synonyms": [
      "pes",
      "psik",
      "psicek",
      "havo",
      "havko",
      "hav",
      "haf",
      "hafko",
      "steka",
      "steniatko",
      "bobik"
    ],
    "audioFile": "freesound_community-small-dog-barking-84707.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/animals/dog_barking.ogg"
    ],
    "synthType": "dog",
    "fact": "To bol psík! Psík je najlepší kamarát človeka. Stráži domček, veselo vrtí chvostíkom a robí hav-hav.",
    "hint": "Je to zvieratko so štyrmi labkami, ktoré stráži domček, vrtí chvostíkom a šteká."
  },
  {
    "id": "macka",
    "theme": "animals",
    "name": "Mačička",
    "emoji": "🐱",
    "onomatopoeia": "Mňau-mňau!",
    "synonyms": [
      "macka",
      "macicka",
      "kocik",
      "kocur",
      "kocurik",
      "mnau",
      "cica",
      "mica",
      "maciatko",
      "mrau"
    ],
    "audioFile": "",
    "audioUrls": [
      "https://upload.wikimedia.org/wikipedia/commons/6/62/Meow.ogg",
      "https://actions.google.com/sounds/v1/animals/cat_purr_close.ogg"
    ],
    "synthType": "cat",
    "fact": "To bola mačička! Mačička má mäkučký kožúštek, rada sa túli, chytá myšky a keď je spokojná, pradie.",
    "hint": "Toto zvieratko má mäkké fúziky, rado pije mliečko a robí mňau."
  },
  {
    "id": "krava",
    "theme": "animals",
    "name": "Kravička",
    "emoji": "🐮",
    "onomatopoeia": "Múúú!",
    "synonyms": [
      "krava",
      "kravicka",
      "mu",
      "muu",
      "muuu",
      "teliatko",
      "byk",
      "kravka"
    ],
    "audioFile": "dragon-studio-cow-moo-1-472361.mp3",
    "audioUrls": [
      "https://upload.wikimedia.org/wikipedia/commons/f/f3/Mudchute_cow_1.ogg",
      "https://upload.wikimedia.org/wikipedia/commons/b/b3/Single_Cow_Moo.ogg"
    ],
    "synthType": "cow",
    "fact": "To bola kravička! Kravička sa pasie na zelenej lúke, papá trávičku a dáva nám zdravé biele mliečko.",
    "hint": "Je to veľké zvieratko na lúke, ktoré nám dáva biele mliečko."
  },
  {
    "id": "kohut",
    "theme": "animals",
    "name": "Kohútik",
    "emoji": "🐓",
    "onomatopoeia": "Kikirikí!",
    "synonyms": [
      "kohut",
      "kohutik",
      "kikiriki"
    ],
    "audioFile": "dragon-studio-rooster-crowing-364473.mp3",
    "audioUrls": [],
    "synthType": "rooster",
    "fact": "To bol kohútik! Kohútik vstáva hneď za rána, vyskočí na plot a svojím kikirikí budí celý dvor.",
    "hint": "Toto zvieratko má červený hrebienok a ráno budí celý dvor svojím kikirikí."
  },
  {
    "id": "ovecka",
    "theme": "animals",
    "name": "Ovečka",
    "emoji": "🐑",
    "onomatopoeia": "Bééé!",
    "synonyms": [
      "ovca",
      "ovecka",
      "baran",
      "barancek",
      "jahnitko",
      "jahniatko",
      "be",
      "bee",
      "beee"
    ],
    "audioFile": "u_ckpn52p1rm-sheep-baaing-554226.mp3",
    "audioUrls": [],
    "synthType": "sheep",
    "fact": "To bola ovečka! Ovečka má teplý kučeravý kožúšok z vlny, z ktorej sa robia teplé svetríky a čiapky.",
    "hint": "Je to biele kučeravé zvieratko, z ktorého vlny sa štrikujú teplé svetríky."
  },
  {
    "id": "zaba",
    "theme": "animals",
    "name": "Žabka",
    "emoji": "🐸",
    "onomatopoeia": "Kvá-kvá!",
    "synonyms": [
      "zaba",
      "zabka",
      "zabiak",
      "kva",
      "kvak",
      "kvaka",
      "kuak"
    ],
    "audioFile": "u_dtw7a5lpx2-frog-sound-568831.mp3",
    "audioUrls": [],
    "synthType": "frog",
    "fact": "To bola zelená žabka! Žabka býva pri rybníku, rada sedí na lekne a robí veľké skoky hop-hop.",
    "hint": "Je to malé zelené zvieratko, ktoré býva pri vode a vysoko skáče."
  },
  {
    "id": "sova",
    "theme": "animals",
    "name": "Sovička",
    "emoji": "🦉",
    "onomatopoeia": "Hú-hú!",
    "synonyms": [
      "sova",
      "sovicka",
      "hu",
      "huu",
      "huhu",
      "vtak"
    ],
    "audioFile": "",
    "audioUrls": [],
    "synthType": "owl",
    "fact": "To bola múdra sovička! Sovička cez deň spinká v dutine stromu a v noci lieta po lese a húka hú-hú.",
    "hint": "Je to nočný vtáčik s veľkými očkami, ktorý cez deň spí a v noci húka."
  },
  {
    "id": "vcielka",
    "theme": "animals",
    "name": "Včielka",
    "emoji": "🐝",
    "onomatopoeia": "Bzzz-bzzz!",
    "synonyms": [
      "vcela",
      "vcielka",
      "bzz",
      "bzzz",
      "cmeliak",
      "osa",
      "med",
      "bzuci"
    ],
    "audioFile": "freesound_community-bee-flying-loop-42287.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/animals/bee_buzz.ogg"
    ],
    "synthType": "bee",
    "fact": "To bola usilovná včielka! Včielka lieta z kvietka na kvietok a vyrába pre nás sladký zlatistý medík.",
    "hint": "Je to malý žlto-čierny chrobáčik, ktorý bzučí a vyrába sladký med."
  },
  {
    "id": "hasici",
    "theme": "around",
    "name": "Hasiči",
    "emoji": "🚒",
    "onomatopoeia": "Hú-há, hú-há!",
    "synonyms": [
      "hasici",
      "hasic",
      "poziarnici",
      "sirena",
      "huha",
      "huka",
      "poziar"
    ],
    "audioFile": "49053354-fire-truck-siren-2-307511.mp3",
    "audioUrls": [],
    "synthType": "siren",
    "fact": "To bolo hasičské auto! Hasiči majú hlasnú sirénu, aby im všetci uvoľnili cestu, keď sa ponáhľajú pomáhať.",
    "hint": "Je to veľké červené auto s hlasnou sirénou, ktoré chodí hasiť oheň."
  },
  {
    "id": "vlak",
    "theme": "around",
    "name": "Vláčik",
    "emoji": "🚂",
    "onomatopoeia": "Ššš-ššš, tú-tú!",
    "synonyms": [
      "vlak",
      "vlacik",
      "lokomotiva",
      "masinka",
      "tutu",
      "ci",
      "cici",
      "zeleznica"
    ],
    "audioFile": "kalsstockmedia-train-passing-by-283841.mp3",
    "audioUrls": [],
    "synthType": "train",
    "fact": "To bol vláčik! Vláčik jazdí po dlhých koľajniciach, ťahá za sebou vagóniky a veselo píska tú-tú.",
    "hint": "Jazdí po železných koľajniciach, má veľa vagónov a hlasno píska."
  },
  {
    "id": "auto",
    "theme": "around",
    "name": "Autíčko",
    "emoji": "🚗",
    "onomatopoeia": "Tút-tút!",
    "synonyms": [
      "auto",
      "auticko",
      "trubi",
      "klakson",
      "tut",
      "brm",
      "autobus",
      "motor"
    ],
    "audioFile": "",
    "audioUrls": [],
    "synthType": "car",
    "fact": "To bolo autíčko! Autíčko má štyri kolesá, vozí nás do škôlky alebo na výlet a vie veselo zatrúbiť tút-tút.",
    "hint": "Má štyri kolesá, volant a chodíme s ním na výlety alebo do škôlky."
  },
  {
    "id": "lietadlo",
    "theme": "around",
    "name": "Lietadlo",
    "emoji": "✈️",
    "onomatopoeia": "Vrrr-ššš!",
    "synonyms": [
      "lietadlo",
      "lietadielko",
      "eroplan",
      "lieta",
      "obloha"
    ],
    "audioFile": "tanweraman-big-plane-sound-effect-247601.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/transportation/airplane_in_flight.ogg"
    ],
    "synthType": "airplane",
    "fact": "To bolo lietadlo! Lietadlo má veľké krídla, lieta vysoko nad obláčikmi a vozí ľudí do ďalekých krajín.",
    "hint": "Má veľké krídla a lieta vysoko na oblohe medzi obláčikmi."
  },
  {
    "id": "dazd",
    "theme": "around",
    "name": "Dážď a búrka",
    "emoji": "⛈️",
    "onomatopoeia": "Kvap-kvap, bum!",
    "synonyms": [
      "dazd",
      "dazdik",
      "burka",
      "hrom",
      "blesk",
      "prsi",
      "kvapky",
      "pocasie"
    ],
    "audioFile": "49053354-thunder-and-rain-307514.mp3",
    "audioUrls": [],
    "synthType": "rain",
    "fact": "To bol dáždik a búrka! Dážď polieva kvietky, stromy a trávičku, aby krásne rástli. Vtedy si berieme dáždnik.",
    "hint": "Padá z oblakov na zem, polieva kvietky a berieme si kvôli tomu dáždnik."
  },
  {
    "id": "budik",
    "theme": "around",
    "name": "Budík",
    "emoji": "⏰",
    "onomatopoeia": "Tik-tak, cŕŕŕn!",
    "synonyms": [
      "budik",
      "hodinky",
      "tik",
      "tak",
      "zvonenie"
    ],
    "audioFile": "",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg"
    ],
    "synthType": "clock",
    "fact": "To bol budík! Hodiny robia tik-tak a ráno nás budík veselo zazvonením zobudí do nového dňa.",
    "hint": "Robí tik-tak a ráno nás zvonením budí z postieľky."
  },
  {
    "id": "zvoncek",
    "theme": "around",
    "name": "Zvonček",
    "emoji": "🔔",
    "onomatopoeia": "Cing-ciling!",
    "synonyms": [
      "zvoncek",
      "zvon",
      "ding",
      "dong",
      "zvoni"
    ],
    "audioFile": "freesound_community-door-bell-sound-99933.mp3",
    "audioUrls": [],
    "synthType": "doorbell",
    "fact": "To bol zvonček pri dverách! Keď príde návšteva alebo poštár, stlačí zvonček a ozve sa príjemné ding-dong.",
    "hint": "Zazvoní ding-dong, keď k nám príde návšteva ku dverám."
  },
  {
    "id": "telefon",
    "theme": "around",
    "name": "Telefón",
    "emoji": "📞",
    "onomatopoeia": "Cŕŕn-cŕŕn!",
    "synonyms": [
      "telefon",
      "mobil",
      "halo",
      "volat",
      "crn"
    ],
    "audioFile": "liecio-classic-90x27s-ring-telefone-132277.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/alarms/phone_alerts_and_rings.ogg"
    ],
    "synthType": "phone",
    "fact": "To zvonil telefón! Cez telefón sa môžeme rozprávať s babkou, dedkom alebo s mamičkou, aj keď sú ďaleko.",
    "hint": "Zvoní, keď nám chce niekto zavolať a povedať haló."
  },
  {
    "id": "klavir",
    "theme": "instruments",
    "name": "Klavír",
    "emoji": "🎹",
    "onomatopoeia": "Plink-plank!",
    "synonyms": [
      "klavir",
      "piano",
      "klavesy",
      "pianino",
      "klavirik"
    ],
    "audioFile": "universfield-soft-piano-logo-141290.mp3",
    "audioUrls": [],
    "synthType": "piano",
    "fact": "To hral klavír! Klavír má biele a čierne klávesy. Keď na ne ťukáme prštekmi, hrá krásne pesničky.",
    "hint": "Je to veľký hudobný nástroj, ktorý má biele a čierne klávesy."
  },
  {
    "id": "bubon",
    "theme": "instruments",
    "name": "Bubon",
    "emoji": "🥁",
    "onomatopoeia": "Bum-bum-bác!",
    "synonyms": [
      "bubon",
      "bubnik",
      "bubny",
      "bum",
      "bac",
      "bicie"
    ],
    "audioFile": "",
    "audioUrls": [],
    "synthType": "drum",
    "fact": "To hral bubon! Na bubon sa ťuká paličkami alebo rúčkami a drží veselý rytmus bum-bum-bác.",
    "hint": "Ťukáme naň paličkami alebo rúčkami a robí veselé bum-bum."
  },
  {
    "id": "gitara",
    "theme": "instruments",
    "name": "Gitara",
    "emoji": "🎸",
    "onomatopoeia": "Brnk-brnk!",
    "synonyms": [
      "gitara",
      "gitarka",
      "struny",
      "brnk"
    ],
    "audioFile": "u_xg7ssi08yr-acoustic-guitar-363627.mp3",
    "audioUrls": [],
    "synthType": "guitar",
    "fact": "To hrala gitara! Gitara je z dreva, má napnuté struny a keď na ne brnkáme, hrá jemné akordy k pesničkám.",
    "hint": "Má drevené bruško a šesť strún, na ktoré sa brnká prštekmi."
  },
  {
    "id": "trubka",
    "theme": "instruments",
    "name": "Trúbka",
    "emoji": "🎺",
    "onomatopoeia": "Ta-ta-táá!",
    "synonyms": [
      "trubka",
      "trubicka",
      "fanfara",
      "trubenie"
    ],
    "audioFile": "",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/alarms/bugle_tune.ogg"
    ],
    "synthType": "trumpet",
    "fact": "To hrala zlatá trúbka! Do trúbky sa fúka ústami a vie zahrať slávnostnú kráľovskú fanfáru.",
    "hint": "Je to lesklý zlatý nástroj, do ktorého sa fúka a hrá slávnostné fanfáry."
  },
  {
    "id": "flauta",
    "theme": "instruments",
    "name": "Flauta",
    "emoji": "🪈",
    "onomatopoeia": "Fí-fú-fí!",
    "synonyms": [
      "flauta",
      "flauticka",
      "pistalka",
      "pistala"
    ],
    "audioFile": "freesound_community-flauta-de-amolador-002-94755.mp3",
    "audioUrls": [],
    "synthType": "flute",
    "fact": "To hrala flautička! Flauta má malé dierky pre pršteky a znie jemne a sladko ako spev vtáčika.",
    "hint": "Fúka sa do nej, má malé dierky na pršteky a znie jemne ako vtáčik."
  },
  {
    "id": "xylofon",
    "theme": "instruments",
    "name": "Xylofón",
    "emoji": "🎼",
    "onomatopoeia": "Cing-cing-cink!",
    "synonyms": [
      "xylofon",
      "zvonkohra",
      "palicky",
      "kovofon",
      "cink"
    ],
    "audioFile": "freesound_community-078834_child39s-xylophone-2-88465.mp3",
    "audioUrls": [],
    "synthType": "xylophone",
    "fact": "To hral xylofón! Xylofón má farebné doštičky zoradené od najväčšej po najmenšiu a hráme naň paličkou.",
    "hint": "Má farebné doštičky, na ktoré sa ťuká malou paličkou a veselo cinkajú."
  },
  {
    "id": "sanitka",
    "theme": "around",
    "name": "Sanitka",
    "emoji": "🚑",
    "onomatopoeia": "viú-viú",
    "synonyms": [
      "sanitka",
      "húkačka",
      "nemocnica",
      "záchranka",
      "sanita",
      "ambulance",
      "ambulancia"
    ],
    "audioFile": "u_y7hkx2xrtt-pss200n-1sygnl-483081.mp3",
    "audioUrls": [],
    "synthType": "",
    "fact": "To bola sanitka! V sanitke sa ponáhľajú záchranári a lekári pomáhať chorým ľuďom do nemocnice a húkajú viú-viú.",
    "hint": "Je to biele záchranárske auto s majáčikom, ktoré vozí chorých ľudí k pánovi doktorovi do nemocnice."
  },
  {
    "id": "sliepocka",
    "theme": "animals",
    "name": "Sliepočka",
    "emoji": "🐔",
    "onomatopoeia": "kvok-kvok",
    "synonyms": [
      "sliepka",
      "sliepočka",
      "kura",
      "slepička",
      "kuriatko",
      "kurca",
      "kvok",
      "kotkodak",
      "pipi"
    ],
    "audioFile": "ribhavagrawal-chicken-cluking-type-1-293315.mp3",
    "audioUrls": [],
    "synthType": "",
    "fact": "To bola sliepočka! Sliepočka chodí po dvore, ďobe zobáčikom zrniečka, stará sa o malé žlté kuriatka a znáša nám zdravé vajíčka.",
    "hint": "Býva na dvore v kuríne, ďobe zrniečka, robí kot-kot-kodák a znáša nám vajíčka."
  },
  {
    "id": "konik",
    "theme": "animals",
    "name": "Koník",
    "emoji": "🐴",
    "onomatopoeia": "erdží",
    "synonyms": [
      "kon",
      "kôň",
      "konik",
      "koník",
      "konicek",
      "koníček",
      "žriebätko",
      "zriebatko",
      "ihaha",
      "íhahá",
      "kopytka",
      "ponik",
      "poník"
    ],
    "audioFile": "dragon-studio-horse-neigh-515279.mp3",
    "audioUrls": [],
    "synthType": "",
    "fact": "To bol koník! Koník má krásnu dlhú hrivu, rýchlo cvála po lúke, kopýtkami klopká klop-klop a veľmi rád chrumká mrkvičku alebo jabĺčko.",
    "hint": "Je to veľké ušľachtilé zvieratko s dlhou hrivou, ktoré rýchlo cvála, klopká kopýtkami a erdží í-ha-há."
  },
  {
    "id": "lod",
    "theme": "around",
    "name": "Loď",
    "emoji": "🚢",
    "onomatopoeia": "Túúú-túúú, špliech!",
    "synonyms": [
      "lod",
      "loď",
      "lodka",
      "loďka",
      "lodicka",
      "lodička",
      "parnik",
      "parník",
      "cln",
      "čln",
      "plachetnica",
      "kapitan",
      "kapitán",
      "more",
      "plava",
      "pláva",
      "tuuu",
      "túúú"
    ],
    "audioFile": "freesound_community-ship-horn-distant-38390.mp3",
    "audioUrls": [],
    "synthType": "",
    "fact": "To bola veľká loď! Loďka sa plaví po vode, riekach aj po šírom mori. Jej kapitán zatrúbi hlbokým hlasom túúú-túúú, keď vyráža na ďalekú plavbu.",
    "hint": "Plaví sa po vode a po mori, má svojho kapitána a pred vyplávaním hlasno zatrúbi."
  },
  {
    "id": "sprcha",
    "theme": "around",
    "name": "Sprcha",
    "emoji": "🚿",
    "onomatopoeia": "Šššš-čľup!",
    "synonyms": [
      "sprcha",
      "sprchovanie",
      "sprchovať",
      "voda",
      "kúpeľňa",
      "umývať",
      "umývanie",
      "mydlo",
      "pena",
      "čľup"
    ],
    "audioFile": "nokono-water-in-the-shower-397390.mp3",
    "audioUrls": [],
    "synthType": "",
    "fact": "To bola sprcha v kúpeľni! Teplá vodička zo sprchy nás pekne umyje mydielkom od hlavy až po päty, aby sme boli čistí, voňaví a zdraví.",
    "hint": "Stojí v kúpeľni, tečie z nej teplá vodička ako jemný dáždik a umývame sa pod ňou mydlom."
  },
  {
    "id": "smiech",
    "theme": "around",
    "name": "Smiech",
    "emoji": "😂",
    "onomatopoeia": "Ha-ha-ha, chi-chi!",
    "synonyms": [
      "smiech",
      "smiať",
      "smeje",
      "zasmiať",
      "chichot",
      "radosť",
      "veselý",
      "veselo",
      "haha",
      "chichi"
    ],
    "audioFile": "freesound_community-kids-laugh-45357.mp3",
    "audioUrls": [],
    "synthType": "",
    "fact": "To bol veselý smiech! Keď máme dobrú náladu, hráme sa s kamarátmi alebo počujeme niečo vtipné, smejeme sa ha-ha-ha a hneď je okolo nás veselšie.",
    "hint": "Ozýva sa vtedy, keď sa veľmi tešíme, máme radosť alebo počujeme niečo veselé a vtipné."
  },
  {
    "id": "lev",
    "theme": "animals",
    "name": "Lev",
    "emoji": "🦁",
    "onomatopoeia": "Rrr-grrr!",
    "synonyms": [
      "lev",
      "levik",
      "levík",
      "levica",
      "rev",
      "kral zvierat"
    ],
    "audioFile": "soundzee-lion-snarl-growl-354324.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/animals/lion_roar.ogg"
    ],
    "synthType": "dog",
    "fact": "To bol kráľ zvierat — lev! Lev má veľkú zlatú hrivu okolo hlavy a jeho silný rev je počuť ďaleko po celej savane.",
    "hint": "Je to kráľ zvierat s veľkou zlatou hrivou, ktorý hlasno reve."
  },
  {
    "id": "slon",
    "theme": "animals",
    "name": "Slon",
    "emoji": "🐘",
    "onomatopoeia": "Túúú-fúú!",
    "synonyms": [
      "slon",
      "slonik",
      "sloník",
      "slonica",
      "chobot",
      "kly"
    ],
    "audioFile": "dragon-studio-elephant-trumpeting-494313.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/animals/elephant_trumpeting.ogg"
    ],
    "synthType": "trumpet",
    "fact": "To bol veľký slon! Sloník má dlhý šikovný chobot, ktorým si podáva jedlo, pije vodu a vie cezeň veselo zatrúbiť.",
    "hint": "Je to najväčšie suchozemské zvieratko s dlhým chobotom a veľkými ušami."
  },
  {
    "id": "kacka",
    "theme": "animals",
    "name": "Kačička",
    "emoji": "🦆",
    "onomatopoeia": "Kač-kač!",
    "synonyms": [
      "kacka",
      "kačka",
      "kacicka",
      "kačička",
      "kacer",
      "káčer",
      "kaciatko",
      "kac",
      "káč"
    ],
    "audioFile": "magiaz-duck-405695.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/animals/duck_quack.ogg"
    ],
    "synthType": "frog",
    "fact": "To bola kačička! Kačička rada pláva na rybníku, má plochý oranžový zobáčik a volá na svoje malé káčatká kač-kač.",
    "hint": "Pláva na rybníku, má oranžový zobáčik a robí kač-kač."
  },
  {
    "id": "prasiatko",
    "theme": "animals",
    "name": "Prasiatko",
    "emoji": "🐷",
    "onomatopoeia": "Kro-kro, kvík!",
    "synonyms": [
      "prasiatko",
      "prasa",
      "svinka",
      "kroch",
      "krokro",
      "kvik",
      "rypacik"
    ],
    "audioFile": "jimbrunt-chatty-pigs-224472.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/animals/pig_oink.ogg"
    ],
    "synthType": "frog",
    "fact": "To bolo ružové prasiatko! Prasiatko má zatočený chvostík ako vývrtku, guľatý rypáčik a rado sa váľa v chládku.",
    "hint": "Je ružové, má guľatý rypáčik, zatočený chvostík a krochká kro-kro."
  },
  {
    "id": "koza",
    "theme": "animals",
    "name": "Kozička",
    "emoji": "🐐",
    "onomatopoeia": "Mééé!",
    "synonyms": [
      "koza",
      "kozicka",
      "kozička",
      "kozliatko",
      "cap",
      "capko",
      "mee",
      "meee"
    ],
    "audioFile": "freesound_community-happy-goat-6463.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/animals/goat_bleat.ogg"
    ],
    "synthType": "sheep",
    "fact": "To bola kozička! Kozička má malé rožky, krátku briadku, rada skáče po kopcoch a dáva nám zdravé kozie mliečko.",
    "hint": "Má malé rožky a briadku, rada skáče a mečí mééé."
  },
  {
    "id": "vlk",
    "theme": "animals",
    "name": "Vĺčik",
    "emoji": "🐺",
    "onomatopoeia": "Aúúú!",
    "synonyms": [
      "vlk",
      "vlcik",
      "vĺčik",
      "auu",
      "auuu",
      "vyje"
    ],
    "audioFile": "universfield-wolf-howl-140235.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/animals/wolf_howl.ogg"
    ],
    "synthType": "owl",
    "fact": "To bol lesný vĺčik! Vĺčik žije vo svorke so svojou rodinou a večer zavýjaním aúúú dáva ostatným vlkom vedieť, kde je.",
    "hint": "Podobá sa na veľkého psíka z lesa a v noci na mesiac zavýja aúúú."
  },
  {
    "id": "kukulienka",
    "theme": "animals",
    "name": "Kukučka",
    "emoji": "🐦",
    "onomatopoeia": "Ku-kú, ku-kú!",
    "synonyms": [
      "kukulienka",
      "kukucka",
      "kukučka",
      "kuku",
      "kukú",
      "vtacik",
      "vtáčik"
    ],
    "audioFile": "subhamita-cuckoo-sound-effect-01-326777.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/animals/cuckoo_clock_cuckoo.ogg"
    ],
    "synthType": "flute",
    "fact": "To bola jarná kukučka! Keď na jar v lese zakuká ku-kú, všetci vedia, že zima je preč a prichádza teplé slniečko.",
    "hint": "Je to lesný vtáčik, ktorý na jar veselo volá ku-kú, ku-kú."
  },
  {
    "id": "macko",
    "theme": "animals",
    "name": "Medveď",
    "emoji": "🐻",
    "onomatopoeia": "Brum-brum!",
    "synonyms": [
      "medved",
      "medveď",
      "macko",
      "medvedik",
      "medvedík",
      "brum",
      "brumbum"
    ],
    "audioFile": "universfield-bear-growl-191995.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/animals/bear_growl.ogg"
    ],
    "synthType": "dog",
    "fact": "To bol veľký hnedý medveď! Macko má rád sladký medík, lesné maliny a celú zimu prespí v teplom brlôžku.",
    "hint": "Je veľký a chlpatý, miluje medík a maliny a v zime spí v brlohu."
  },
  {
    "id": "opica",
    "theme": "animals",
    "name": "Opička",
    "emoji": "🐒",
    "onomatopoeia": "Ú-ú-á-á!",
    "synonyms": [
      "opica",
      "opicka",
      "opička",
      "makak",
      "banan",
      "banán",
      "dzungla"
    ],
    "audioFile": "freesound_community-monkey-scream-6407.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/animals/monkey_chatter.ogg"
    ],
    "synthType": "bird",
    "fact": "To bola veselá opička! Opička sa šikovne húpe z konára na konár pomocou rúk aj dlhého chvostíka a veľmi rada papá banány.",
    "hint": "Šplhá sa po stromoch v džungli, má dlhý chvostík a miluje žlté banány."
  },
  {
    "id": "delfin",
    "theme": "animals",
    "name": "Delfín",
    "emoji": "🐬",
    "onomatopoeia": "Pí-pí, čľup!",
    "synonyms": [
      "delfin",
      "delfín",
      "delfinik",
      "ryba",
      "skace"
    ],
    "audioFile": "freesound_community-dolphin-noise-6968.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/animals/dolphin_chirp.ogg"
    ],
    "synthType": "flute",
    "fact": "To bol šikovný delfín! Delfíny žijú v mori, vysoko skáču nad vlny a rozprávajú sa spolu veselým pískaním.",
    "hint": "Žije v mori, vysoko skáče nad vlny a priateľsky píska."
  },
  {
    "id": "policia",
    "theme": "around",
    "name": "Polícia",
    "emoji": "🚓",
    "onomatopoeia": "Hú-há, hú-há!",
    "synonyms": [
      "policia",
      "polícia",
      "policajt",
      "policajti",
      "policajne auto",
      "majak",
      "158"
    ],
    "audioFile": "dragon-studio-police-siren-397963.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/emergency/police_siren.ogg"
    ],
    "synthType": "siren",
    "fact": "To bolo policajné auto! Pani policajtka a pán policajt strážia poriadok na cestách aj v meste a pomáhajú ľuďom v núdzi.",
    "hint": "Je to auto s modro-červeným majáčikom, ktoré stráži poriadok a bezpečnosť v meste."
  },
  {
    "id": "motorka",
    "theme": "around",
    "name": "Motorka",
    "emoji": "🏍️",
    "onomatopoeia": "Vrrr-brm!",
    "synonyms": [
      "motorka",
      "motocykel",
      "vroom",
      "prilba"
    ],
    "audioFile": "vadim_makes_sound-motorcycle-rev-hype-alert-641368.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/transportation/motorcycle_rev.ogg"
    ],
    "synthType": "car",
    "fact": "To bola rýchla motorka! Motorka má dve kolesá a každý motorkár si musí pre bezpečnosť nasadiť pevnú prilbu na hlavu.",
    "hint": "Má dve kolesá, rýchly motor a šofér na nej nosí na hlave prilbu."
  },
  {
    "id": "bicykel",
    "theme": "around",
    "name": "Bicykel",
    "emoji": "🚲",
    "onomatopoeia": "Cing-cing!",
    "synonyms": [
      "bicykel",
      "bicyklik",
      "bicyklík",
      "koleso",
      "zvoncek na bicykli",
      "cing"
    ],
    "audioFile": "freesound_community-bicycle-ring-bell-70138.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/alarms/bicycle_bell.ogg"
    ],
    "synthType": "doorbell",
    "fact": "To bol zvonček na bicykli! Keď sa bicyklujeme po chodníku alebo cyklotrase, cinknutím dáme ostatným vedieť, že prichádzame.",
    "hint": "Má dve kolesá, pedále a na riadidlách malý kovový zvonček."
  },
  {
    "id": "helikoptera",
    "theme": "around",
    "name": "Vrtuľník",
    "emoji": "🚁",
    "onomatopoeia": "Ťap-ťap-ťap!",
    "synonyms": [
      "vrtulnik",
      "vrtuľník",
      "helikoptera",
      "helikoptéra",
      "vrtula"
    ],
    "audioFile": "soundreality-helicopter-129052.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/transportation/helicopter_hover.ogg"
    ],
    "synthType": "airplane",
    "fact": "To bol vrtuľník! Vrtuľník má nad kabínou veľkú točiacu sa vrtuľu, vďaka ktorej dokáže vzlietnuť priamo hore aj z malej lúky.",
    "hint": "Lieta na oblohe a nad kabínou sa mu rýchlo točí veľká vrtuľa."
  },
  {
    "id": "vietor",
    "theme": "around",
    "name": "Vietor",
    "emoji": "🌬️",
    "onomatopoeia": "Fúúú-ššš!",
    "synonyms": [
      "vietor",
      "vietrik",
      "vetrik",
      "vetrík",
      "fuka",
      "fúka",
      "fuci",
      "fučí"
    ],
    "audioFile": "dragon-studio-winter-wind-402331.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/weather/wind_howling.ogg"
    ],
    "synthType": "rain",
    "fact": "To zafúkal silný vietor! Vietor hýbe listami na stromoch, ženie obláčiky po oblohe a na jeseň nám pomáha púšťať šarkana.",
    "hint": "Nevidíme ho, ale cítime ho na líčkach, hýbe stromami a na jeseň dvíha šarkana."
  },
  {
    "id": "potok",
    "theme": "around",
    "name": "Potôčik",
    "emoji": "🏞️",
    "onomatopoeia": "Žblnk-žblnk!",
    "synonyms": [
      "potok",
      "potocik",
      "potôčik",
      "rieka",
      "riecka",
      "zblnk",
      "žblnk"
    ],
    "audioFile": "freesound_community-babbling_brook_01-70691.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/water/stream_babbling.ogg"
    ],
    "synthType": "rain",
    "fact": "To žblnkal čistý lesný potôčik! Voda v potôčiku skáče cez hladké kamienky a zvieratká sa doň chodia napiť.",
    "hint": "Tečie lesom cez kamienky, príjemne žblnká a chodia sa k nemu napiť zvieratká."
  },
  {
    "id": "hodiny",
    "theme": "around",
    "name": "Kukučkové hodiny",
    "emoji": "🕰️",
    "onomatopoeia": "Tik-tak, ku-kú!",
    "synonyms": [
      "hodiny",
      "kukuckove",
      "kukučkové",
      "tik tak",
      "tiktak",
      "cas",
      "čas"
    ],
    "audioFile": "patolenin-electronic-cuckoo-clock-sound-562195.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/alarms/grandfather_clock_chime.ogg"
    ],
    "synthType": "clock",
    "fact": "To boli kukučkové hodiny na stene! Celý deň tichučko tikajú tik-tak a každú celú hodinu z nich vykukne drevená kukučka.",
    "hint": "Visia na stene, robia tik-tak a každú hodinu z nich vykukne malý vtáčik."
  },
  {
    "id": "dvere",
    "theme": "around",
    "name": "Klopanie na dvere",
    "emoji": "🚪",
    "onomatopoeia": "Ťuk-ťuk, klop-klop!",
    "synonyms": [
      "dvere",
      "klopanie",
      "klop",
      "tuk",
      "ťuk",
      "navsteva",
      "návšteva",
      "klopanie na dvere",
      "klopat",
      "tuk tuk",
      "klop klop"
    ],
    "audioFile": "tanweraman-door-knock-505136.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/doors/wood_knock.ogg"
    ],
    "synthType": "drum",
    "fact": "Niekto zaklopal na dvere: ťuk-ťuk! Keď chceme vstúpiť do izbičky alebo do triedy, vždy najprv slušne zaklopeme.",
    "hint": "Ozve sa ťuk-ťuk, keď niekto slušne prosí o otvorenie pred vstupom do izby."
  },
  {
    "id": "potlesk",
    "theme": "around",
    "name": "Potlesk",
    "emoji": "👏",
    "onomatopoeia": "Tlesk-tlesk!",
    "synonyms": [
      "potlesk",
      "tlieskat",
      "tlieskanie",
      "tlesk",
      "bravo",
      "pochvala"
    ],
    "audioFile": "pwlpl-applause-sound-effect-521104.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/crowds/applause.ogg"
    ],
    "synthType": "drum",
    "fact": "To bol veľký potlesk! Tlieskame rukami vtedy, keď sa nám niečo veľmi páči, napríklad divadielko, pesnička alebo keď niekoho pochválime.",
    "hint": "Robíme to dlaňami, keď chceme niekoho pochváliť za krásnu pesničku alebo výkon."
  },
  {
    "id": "vysavac",
    "theme": "around",
    "name": "Vysávač",
    "emoji": "🧹",
    "onomatopoeia": "Vrrrr-ššš!",
    "synonyms": [
      "vysavac",
      "vysávač",
      "vysavat",
      "vysávať",
      "upratovanie",
      "koberec"
    ],
    "audioFile": "freesound_community-vacuum-cleaner-76618.mp3",
    "audioUrls": [
      "https://actions.google.com/sounds/v1/household/vacuum_cleaner.ogg"
    ],
    "synthType": "airplane",
    "fact": "To hučal vysávač! Vysávač nám doma pomáha povysávať omrvinky a prach z koberca, aby sme mali v izbičke čisto.",
    "hint": "Pomáha nám doma upratovať koberec tým, že hlasno hučí a vysáva prach."
  },
  {
    "id": "organ",
    "theme": "instruments",
    "name": "Organ",
    "emoji": "🎹",
    "onomatopoeia": "láa",
    "synonyms": [
      "organ",
      "orgán",
      "kostolný organ",
      "píšťaly",
      "kostol",
      "varhany"
    ],
    "audioFile": "freesound_community-cathedral-organ-64646.mp3",
    "audioUrls": [],
    "synthType": "",
    "fact": "To bol mohutný organ! Organ je najväčší hudobný nástroj s množstvom dlhých píšťal, cez ktoré prúdi vzduch, a jeho slávnostné tóny často počujeme v kostole alebo v koncertnej sále.",
    "hint": "Je to obrovský hudobný nástroj s dlhými píšťalami, ktorý hrá slávnostne v kostole alebo v koncertnej sále."
  }
];
})();
