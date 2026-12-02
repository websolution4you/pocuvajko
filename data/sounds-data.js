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
      "kohút",
      "kohutik",
      "kohútik",
      "kohuticek",
      "kikiriki",
      "kikirikí"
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
      "vtacik",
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
      "policia",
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
      "vrtulnik",
      "obloha"
    ],
    "audioFile": "",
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
      "voda",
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
      "hodiny",
      "hodinky",
      "tik",
      "tak",
      "tiktak",
      "cas",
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
      "dvere",
      "cink",
      "zvoni"
    ],
    "audioFile": "",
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
    "audioFile": "",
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
      "trubi",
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
      "pistala",
      "fuka"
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
      "sliepocka",
      "sliepočka",
      "slepicka",
      "slepička",
      "sliepky",
      "kura",
      "kurca",
      "kurča",
      "kuriatko",
      "kurcatko",
      "kvok",
      "kotkodak",
      "kotkodák",
      "pipi",
      "vajicko",
      "vajicka"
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
      "klop",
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
    "name": "sprcha",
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
    "audioFile": "freesound_community-aukward-smile-38707.mp3",
    "audioUrls": [],
    "synthType": "",
    "fact": "To bol veselý smiech! Keď máme dobrú náladu, hráme sa s kamarátmi alebo počujeme niečo vtipné, smejeme sa ha-ha-ha a hneď je okolo nás veselšie.",
    "hint": "Ozýva sa vtedy, keď sa veľmi tešíme, máme radosť alebo počujeme niečo veselé a vtipné."
  }
];
})();
