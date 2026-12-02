/**
 * Počúvajko — Interaktívne rozprávky na každý deň + Edukačná Knowledge Base (RAG) pre MŠ
 * Podporuje slovenčinu (sk) aj angličtinu (en).
 */
(() => {
  window.Pocuvajko = window.Pocuvajko || {};

  // ==================== EDUKAČNÁ KNOWLEDGE BASE (RAG PRE ZVEDAVÉ DETSKÉ OTÁZKY) ====================
  const KNOWLEDGE_BASE = {
    sk: [
      {
        id: 'kb_ruky',
        keywords: ['preco umyvat', 'spinave ruky', 'bakterie', 'bacily', 'mydlo', 'hygiena', 'zubky', 'zuby'],
        answer: 'To je múdra otázka! Na rúčkach sa pri hre schovávajú malinké neviditeľné bacily. Keď si rúčky umyjeme teplou vodou a mydlom, bacily odplávajú preč a bruško nás nebude bolieť.'
      },
      {
        id: 'kb_jezko',
        keywords: ['jezko', 'pichliace', 'picha', 'bodliaky', 'ihlicky'],
        answer: 'Zaujímavá otázka! Ježko má pichľavý kabátik preto, aby sa ochránil. Keď sa zľakne, schúli sa do pichľavej guľôčky a žiadna líška sa k nemu nedostane.'
      },
      {
        id: 'kb_sova',
        keywords: ['preco sova', 'v noci', 'potme', 'velke oci', 'spi cez den'],
        answer: 'Dobrá otázka! Sovička má obrovské očká a výborné ušká, vďaka ktorým vidí a počuje aj v tme. Preto cez deň oddychuje v strome a v noci stráži les.'
      },
      {
        id: 'kb_pes_chvost',
        keywords: ['vrti chvostom', 'chvostik', 'preco steka', 'njucha', 'nuchac', 'nos'],
        answer: 'Vedel si, že keď psík vrtí chvostíkom, ukazuje nám tým, že sa veľmi teší? A svojím mokrým ňufáčikom dokáže vyňuchať cestu domov aj na veľkú diaľku!'
      },
      {
        id: 'kb_med',
        keywords: ['odkial je med', 'vyraba med', 'pel', 'ul', 'vcielky'],
        answer: 'Včielky zbierajú z kvietkov sladkú šťavu — nektár. Odnesú ju do svojho domčeka, ktorý sa volá úľ, a tam z nej vyrobia sladký a zdravý medík.'
      },
      {
        id: 'kb_mlieko',
        keywords: ['odkial je mlieko', 'mliecko', 'syr', 'maslo', 'tvaroh'],
        answer: 'Biele mliečko nám dáva kravička alebo ovečka, ktoré sa pasú na zelenej trávičke. Z mliečka sa potom vyrába aj chutný syr, maslo a jogurt.'
      },
      {
        id: 'kb_dazd',
        keywords: ['preco prsi', 'odkial je dazd', 'oblak', 'mrak', 'duha'],
        answer: 'Slniečko zohrieva vodu v riekach a moriach a tá stúpa hore do obláčikov. Keď je obláčik plný a ťažký, pustí kvapky späť na zem ako dáždik. A keď cez dážď zasvieti slnko, vznikne krásna dúha!'
      },
      {
        id: 'kb_hrom',
        keywords: ['preco hrmi', 'blesk', 'bojim sa burky', 'hrom'],
        answer: 'Hromu sa nemusíš báť! Keď sa v búrkovom oblaku stretnú kvapky, zablysne sa svetielko a vzduch urobí hlasné bum. Doma v izbičke sme v úplnom bezpečí.'
      },
      {
        id: 'kb_zachranari',
        keywords: ['cislo', '112', '155', '150', 'zavolat pomoc', 'majak', 'preco huka'],
        answer: 'Sanitka a hasiči húkajú a blikajú modrým majáčikom preto, aby im všetky autá uvoľnili cestu. Keď niekto potrebuje veľkú pomoc, dospelí volajú tiesňové číslo 112.'
      },
      {
        id: 'kb_zaba',
        keywords: ['preco zaba', 'skace', 'rybnik', 'lekno', 'plava'],
        answer: 'Žabka má dlhé a silné zadné nôžky ako pružinky! Vďaka nim vie vysoko skákať a výborne plávať vo vode.'
      }
    ],
    en: [
      {
        id: 'kb_ruky',
        keywords: ['why wash', 'dirty hands', 'germs', 'soap', 'teeth'],
        answer: 'Great question! Tiny invisible germs hide on our hands when we play. Washing with warm water and soap washes them away so our tummy stays healthy.'
      },
      {
        id: 'kb_sova',
        keywords: ['why owl', 'at night', 'dark', 'big eyes'],
        answer: 'Good question! An owl has huge eyes and sharp ears that help it see and hear in the dark. So it sleeps during the day and watches the forest at night.'
      },
      {
        id: 'kb_dazd',
        keywords: ['why rain', 'clouds', 'rainbow', 'where rain'],
        answer: 'The warm sun lifts tiny drops of water up into the clouds. When a cloud gets full and heavy, the drops fall back down as rain to water the flowers!'
      },
      {
        id: 'kb_zachranari',
        keywords: ['emergency', 'siren', 'flashing lights', '911', '112'],
        answer: 'Ambulances and fire trucks use loud sirens and flashing lights so all cars move aside and let them hurry to help people in need.'
      }
    ]
  };

  // ==================== INTERAKTÍVNE ROZPRÁVKY ====================
  const STORIES = {
    sk: [
      {
        id: 'bobik',
        dayIndex: 0,
        badge: 'Rozprávka 1 • Zvieratká a hygiena',
        emoji: '🐶',
        image: 'images/stories/bobik.svg',
        title: 'O zatúlanom psíkovi Bobíkovi',
        subtitle: 'Pomôž psíkovi nájsť cestu domov podľa zvukov!',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: '1. kapitola',
            emojis: '🐶🏡🦋',
            soundId: 'pes',
            text: 'Kde bolo, tam bolo, v malom domčeku pri lese býval veselý psík Bobík. Jedného rána uvidel farebného motýlika, rozbehol sa za ním a zrazu zistil, že sa zatúlal a už je ďaleko od svojho domčeka.',
            question: 'Kam sa má Bobík vybrať hľadať cestu domov? Pôjde do tichého lesa, alebo na zelenú lúku?',
            choices: [
              {
                label: '🌲 Do tichého lesa',
                keywords: ['les', 'lesa', 'lesik', 'strom', 'stromy', 'tmav', 'sova', 'prva', 'jedna'],
                reaction: 'Výborne, Bobík vbehol medzi vysoké voňavé stromy do tichého lesa!',
                nextNode: 'les'
              },
              {
                label: '🌻 Na zelenú lúku',
                keywords: ['luka', 'luku', 'luky', 'zelen', 'zelenú', 'zelená', 'trava', 'slnko', 'slnec', 'kvet', 'druha', 'dva'],
                reaction: 'Super, Bobík sa rozbehol po mäkkej trávičke na slnečnú zelenú lúku!',
                nextNode: 'luka'
              }
            ]
          },
          les: {
            chapter: '2. kapitola — V lese',
            emojis: '🌲🦉🐸',
            soundId: 'sova',
            text: 'V lese šumelo lístie a z vysokého dubu sa ozvalo priateľské zahúkanie. Bola to múdra teta Sovička! Povedala Bobíkovi: „Domov sa dostaneš, ak spoznáš, kto to skáče pri lesnom rybníčku.“',
            question: 'Počúvaj: robí kvá-kvá, je zelená a skáče do vody. Kto býva pri rybníčku? Žabka alebo mačička?',
            choices: [
              {
                label: '🐸 Zelená žabka',
                keywords: ['zaba', 'zabka', 'zabiak', 'kva', 'kvak', 'zelena', 'prva', 'jedna'],
                reaction: 'Presne tak, si veľmi šikovný! Pri rybníčku kvákala zelená žabka a ukázala Bobíkovi chodníček k domčeku.',
                nextNode: 'pri_dome'
              },
              {
                label: '🐱 Mačička',
                keywords: ['macka', 'macicka', 'mnau', 'cica', 'druha', 'dva'],
                reaction: 'Mačička veru pri rybníčku nebola, tá sa bojí studenej vody! Bola to zelená žabka, ktorá Bobíkovi ukázala cestu k domčeku.',
                nextNode: 'pri_dome'
              }
            ]
          },
          luka: {
            chapter: '2. kapitola — Na lúke',
            emojis: '🌻🐮🐝',
            soundId: 'krava',
            text: 'Na slnečnej lúke voňali kvietky a zrazu sa ozvalo hlasné zabučanie. Pod stromom sa tam pásla dobrá kravička Malina a okolo nej lietali usilovné chrobáčiky, ktoré vyrábajú sladký med.',
            question: 'Hádaj, kto to bzučí bz-bz z kvietka na kvietok a ukazuje Bobíkovi cestu domov? Včielka alebo sovička?',
            choices: [
              {
                label: '🐝 Usilovná včielka',
                keywords: ['včela', 'včielka', 'šielka', 'šiela', 'siela', 'bzz', 'med', 'cmeliak', 'prvá', 'jedna'],
                reaction: 'Áno, uhádol si! Usilovná včielka zabzučala a priviedla Bobíka rovno k záhradke pri jeho domčeku.',
                nextNode: 'pri_dome'
              },
              {
                label: '🦉 Sovička',
                keywords: ['sova', 'sovička', 'hu', 'druha', 'dva'],
                reaction: 'Sovička cez deň spinká v lese! Na lúke bzučala usilovná včielka, ktorá Bobíka priviedla až k jeho domčeku.',
                nextNode: 'pri_dome'
              }
            ]
          },
          pri_dome: {
            chapter: '3. kapitola — Pred večerou',
            emojis: '🏡🐾🧼',
            soundId: 'zvoncek',
            text: 'Bobík pribehol k dverám domčeka, zazvonil zvonček a z kuchyne rozvoniavala chutná večera. Lenže po dlhom výlete mal Bobík celé labky zablatené od hliny!',
            question: 'Čo musí Bobík aj každé dieťatko urobiť skôr, než si sadne k jedlu? Umyť si labky a rúčky mydlom, alebo ísť hneď papať špinavý?',
            choices: [
              {
                label: '🧼 Umyť si labky a rúčky mydlom',
                keywords: ['umyt', 'umyje', 'mydlo', 'mydlom', 'voda', 'vodou', 'ciste', 'rucky', 'ruky', 'labky', 'kupelna', 'prva', 'jedna'],
                reaction: 'Fantastické! Pred každým jedlom si musíme dôkladne umyť rúčky teplou vodou a mydlom, aby sme boli zdraví.',
                nextNode: 'koniec'
              },
              {
                label: '🥣 Hneď papať špinavý',
                keywords: ['papat', 'jest', 'spinav', 'hned', 'nechat', 'druha', 'dva'],
                reaction: 'Joj, so špinavými labkami by ho rozbolelo bruško! Bobík si radšej pekne umyl labky teplou vodou a mydlom.',
                nextNode: 'koniec'
              }
            ]
          },
          koniec: {
            chapter: 'Koniec rozprávky ⭐',
            emojis: '🐶🥣⭐',
            soundId: 'klavir',
            isEnd: true,
            text: 'S čistými labkami sa Bobík chutne napapal, schúlil sa do svojho teplého pelieška a spokojne zaspinkal. Vďaka tebe sa bezpečne vrátil domov a naučil sa, aká dôležitá je čistota!',
            question: 'Páčila sa ti rozprávka o Bobíkovi? Povedz „ďalšia rozprávka“, ak chceš počuť nový príbeh, alebo „domov“ pre návrat na témy.'
          }
        }
      },
      {
        id: 'zachranari',
        dayIndex: 1,
        badge: 'Rozprávka 2 • Bezpečnosť a pomoc',
        emoji: '🚑',
        image: 'images/stories/zachranari.svg',
        title: 'Ako sanitka a hasiči pomáhali',
        subtitle: 'Rozprávka o záchranároch, ktorí vždy prídu na pomoc',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: '1. kapitola',
            emojis: '🚑🚒🏙️',
            soundId: 'telefon',
            text: 'V záchranárskej stanici bolo pokojné ráno. Zrazu zazvonil červený telefón! Volala pani učiteľka zo škôlky: na strome na dvore uviazlo malé mačiatko a zároveň si malý Tomáško pri behu odrel kolienko.',
            question: 'Ktoré záchranárske auto vyrazí na pomoc ako prvé? Červení hasiči s rebríkom, alebo biela sanitka s pánom doktorom?',
            choices: [
              {
                label: '🚒 Červení hasiči s rebríkom',
                keywords: ['hasici', 'hasic', 'cerven', 'rebrik', 'poziar', 'prva', 'jedna'],
                reaction: 'Výborne! Hasiči naštartovali veľké červené auto s vysokým rebríkom a vyrazili zachrániť mačiatko!',
                nextNode: 'cesta_hasici'
              },
              {
                label: '🚑 Biela sanitka s doktorom',
                keywords: ['sanitka', 'zachranka', 'doktor', 'lekar', 'biela', 'nemocnica', 'druha', 'dva'],
                reaction: 'Skvelá voľba! Záchranári v bielej sanitke zobrali lekárničku a vyrazili ošetriť Tomáškovo kolienko!',
                nextNode: 'cesta_sanitka'
              }
            ]
          },
          cesta_hasici: {
            chapter: '2. kapitola — Cesta mestom',
            emojis: '🚒🚗🛣️',
            soundId: 'hasici',
            text: 'Hasičské auto zaplo modrý majáčik a hlasnú sirénu hú-há, hú-há! Na ceste pred nimi však išlo pomalé osobné autíčko.',
            question: 'Čo musí urobiť šofér v autíčku, keď počuje za sebou sirénu hasičov? Uhnúť na kraj cesty, alebo zastaviť uprostred a zavadzať?',
            choices: [
              {
                label: '🚗 Bezpečne uhnúť na kraj cesty',
                keywords: ['uhnut', 'kraj', 'nabok', 'pustit', 'uvolnit', 'cestu', 'prva', 'jedna'],
                reaction: 'Správne! Všetky autá musia záchranárom ihneď uvoľniť cestu, pretože každá sekunda pomáha.',
                nextNode: 'zachrana'
              },
              {
                label: '🛑 Zostať stáť v strede',
                keywords: ['stred', 'zostat', 'stat', 'zavadzat', 'druha', 'dva'],
                reaction: 'V strede cesty by hasiči nemohli prejsť! Dobrý šofér hneď uhol na kraj cesty a pustil hasičov dopredu.',
                nextNode: 'zachrana'
              }
            ]
          },
          cesta_sanitka: {
            chapter: '2. kapitola — Cesta mestom',
            emojis: '🚑🚗🛣️',
            soundId: 'auto',
            text: 'Sanitka zapla modrý majáčik a sirénu viú-viú! Na križovatke pred ňou išlo malé autíčko.',
            question: 'Čo má urobiť šofér autíčka, keď počuje húkať sanitku? Uvoľniť jej cestu na kraj, alebo ísť pomaly pred ňou?',
            choices: [
              {
                label: '🚗 Uvoľniť cestu na kraj',
                keywords: ['uvolnit', 'uhnut', 'kraj', 'nabok', 'pustit', 'cestu', 'prva', 'jedna'],
                reaction: 'Presne tak! Keď počujeme sanitku alebo hasičov, vždy im uvoľníme cestu, aby mohli rýchlo pomáhať.',
                nextNode: 'zachrana'
              },
              {
                label: '🐢 Ísť pomaly pred ňou',
                keywords: ['pomaly', 'pred', 'zavadzat', 'druha', 'dva'],
                reaction: 'Sanitka sa predsa ponáhľa pomáhať! Šofér autíčka jej preto poslušne uhol na kraj cesty.',
                nextNode: 'zachrana'
              }
            ]
          },
          zachrana: {
            chapter: '3. kapitola — V škôlke',
            emojis: '🐱🩹👧',
            soundId: 'macka',
            text: 'V škôlke už čakali detičky. Hasiči vysunuli rebrík, opatrne zniesli mačiatko zo stromu a ono vďačne zamňaukalo. Pán doktor zo sanitky zatiaľ Tomáškovi vyčistil kolienko a nalepil naň veselú náplasť s obrázkom.',
            question: 'Čo by sme mali povedať záchranárom, keď nám takto obetavo pomôžu? Pekne im poďakovať, alebo odísť bez slova?',
            choices: [
              {
                label: '❤️ Pekne poďakovať „Ďakujeme!“',
                keywords: ['dakujem', 'dakujeme', 'podakovat', 'pekne', 'slusne', 'prva', 'jedna'],
                reaction: 'Nádherné! Slovíčko „ďakujeme“ urobilo záchranárom veľkú radosť a s úsmevom zamávali všetkým deťom.',
                nextNode: 'koniec'
              },
              {
                label: '😶 Odísť bez slova',
                keywords: ['odist', 'bez', 'nic', 'ticho', 'druha', 'dva'],
                reaction: 'Slušné detičky predsa vedia čarovné slovíčko! Všetci zborovo zakričali: „Ďakujeme vám, záchranári!“',
                nextNode: 'koniec'
              }
            ]
          },
          koniec: {
            chapter: 'Koniec rozprávky ⭐',
            emojis: '🚑🚒⭐',
            soundId: 'trubka',
            isEnd: true,
            text: 'Mačiatko dostalo misku mliečka, Tomáškovo kolienko prestalo bolieť a záchranári sa vrátili na stanicu pripravení opäť pomáhať. Dnes si sa naučil, prečo uvoľňujeme cestu sanitke a hasičom!',
            question: 'Chceš si vypočuť ďalšiu rozprávku? Povedz „ďalšia rozprávka“ alebo „domov“.'
          }
        }
      },
      {
        id: 'kvapka',
        dayIndex: 2,
        badge: 'Rozprávka 3 • Príroda a počasie',
        emoji: '⛈️',
        image: 'images/stories/kvapka.svg',
        title: 'Putovanie dažďovej kvapky Perličky',
        subtitle: 'Zisti, prečo kvietky a zvieratká milujú dáždik',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: '1. kapitola',
            emojis: '☁️💧🌈',
            soundId: 'dazd',
            text: 'Vysoko na oblohe v mäkkom bielom obláčiku bývala malá dažďová kvapka Perlička. Keď obláčik oťažel, Perlička zavolala „Jupí!“ a spolu s kamarátkami sa spustila dolu na zem.',
            question: 'Kam má kvapka Perlička dopadnúť, aby urobila najväčšiu radosť? Na smädný kvietok v záhradke, alebo do lesného jazierka?',
            choices: [
              {
                label: '🌷 Na smädný kvietok v záhradke',
                keywords: ['kvet', 'kvietok', 'zahrad', 'rastlin', 'tulipan', 'ruza', 'prva', 'jedna'],
                reaction: 'Krásne! Perlička jemne pristála priamo na lupienkoch smädného kvietka v záhradke!',
                nextNode: 'zahradka'
              },
              {
                label: '🐸 Do lesného jazierka',
                keywords: ['jazierk', 'jazero', 'rybnik', 'voda', 'les', 'zaba', 'druha', 'dva'],
                reaction: 'Čľup! Perlička dopadla do čistého lesného jazierka a urobila na hladine veselé krúžky.',
                nextNode: 'jazierko'
              }
            ]
          },
          zahradka: {
            chapter: '2. kapitola — V záhradke',
            emojis: '🌷🌞🐝',
            soundId: 'vcielka',
            text: 'Kvietok bol od slniečka celý unavený a mal zvesené lístky. Len čo sa však napil čerstvej dažďovej vody, vystrel sa k oblohe a rozkvitol do krásy. Hneď k nemu priletela včielka.',
            question: 'Čo potrebuje každý kvietok a stromček, aby mohol rásť? Vodu a slniečko, alebo cukríky a čokoládu?',
            choices: [
              {
                label: '💧🌞 Vodu a teplé slniečko',
                keywords: ['voda', 'vodu', 'dazd', 'slnko', 'slniecko', 'svetlo', 'prva', 'jedna'],
                reaction: 'Presne tak! Rastlinky pijú korienkami vodu z dažďa a slniečko im dáva teplé lúče na rast.',
                nextNode: 'duha'
              },
              {
                label: '🍬 Cukríky a čokoládu',
                keywords: ['cukrik', 'cokolad', 'sladkost', 'zmrzlin', 'druha', 'dva'],
                reaction: 'Haha, cukríky majú rady deti, ale kvietky nie! Kvietky pijú čistú dažďovú vodičku a tešia sa zo slniečka.',
                nextNode: 'duha'
              }
            ]
          },
          jazierko: {
            chapter: '2. kapitola — Pri jazierku',
            emojis: '🐸🌊🌿',
            soundId: 'zaba',
            text: 'V jazierku sa z dažďa veľmi tešila zelená žabka. Vyskočila na veľký list lekna a zaspievala veselú pesničku do rytmu dažďových kvapiek.',
            question: 'Čo si musíme obliecť a zobrať my deti, keď ideme von do dažďa, aby sme nezmokli? Pršiplášť, gumáky a dáždnik, alebo plavky?',
            choices: [
              {
                label: '☂️ Pršiplášť, gumáky a dáždnik',
                keywords: ['dazdnik', 'prsiplast', 'gumaky', 'bundu', 'cizmy', 'nepremokav', 'prva', 'jedna'],
                reaction: 'Výborne! S dáždnikom a v gumákoch môžeme veselo kráčať po vonku a ostaneme v suchu a teple.',
                nextNode: 'duha'
              },
              {
                label: '🩱 Letné plavky',
                keywords: ['plavky', 'kratasy', 'tricko', 'druha', 'dva'],
                reaction: 'V plavkách by nám v daždi bola zima! Do dažďa si vždy berieme pršiplášť, gumáky a farebný dáždnik.',
                nextNode: 'duha'
              }
            ]
          },
          duha: {
            chapter: 'Koniec rozprávky ⭐',
            emojis: '🌈☀️🎼',
            soundId: 'xylofon',
            isEnd: true,
            text: 'Keď dáždik ustal, spoza obláčika vykuklo teplé slniečko. Jeho lúče posvietili na kvapku Perličku a na oblohe sa rozžiarila sedemfarebná dúha! Teraz už vieš, aký je dážď pre prírodu užitočný.',
            question: 'Páčilo sa ti putovanie kvapky Perličky? Povedz „ďalšia rozprávka“ alebo „domov“.'
          }
        }
      }
    ],
    en: [
      {
        id: 'bobik',
        dayIndex: 0,
        badge: 'Story 1 • Animals & Hygiene',
        emoji: '🐶',
        image: 'images/stories/bobik.svg',
        title: 'Bobík the Lost Puppy',
        subtitle: 'Help the little puppy find his way home by listening to sounds!',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: 'Chapter 1',
            emojis: '🐶🏡🦋',
            soundId: 'pes',
            text: 'Once upon a time, a happy puppy named Bobík lived in a little house near the woods. One morning he chased a colorful butterfly and found himself at a crossroads.',
            question: 'Where should Bobík go to find his way home? Into the quiet forest, or onto the sunny meadow?',
            choices: [
              {
                label: '🌲 Into the quiet forest',
                keywords: ['forest', 'woods', 'trees', 'quiet', 'owl', 'one', 'first'],
                reaction: 'Great choice! Bobík trotted among the tall trees into the quiet forest.',
                nextNode: 'les'
              },
              {
                label: '🌻 Onto the sunny meadow',
                keywords: ['meadow', 'grass', 'sunny', 'sun', 'flowers', 'two', 'second'],
                reaction: 'Awesome! Bobík ran across the soft green grass onto the sunny meadow.',
                nextNode: 'luka'
              }
            ]
          },
          les: {
            chapter: 'Chapter 2 — In the Forest',
            emojis: '🌲🦉🐸',
            soundId: 'sova',
            text: 'High up in an oak tree, a wise owl hooted: "Hello puppy! You will find the path home if you guess who is jumping by the little pond."',
            question: 'Listen: it is green, jumps into water, and says ribbit-ribbit. Who lives by the pond? A frog or a cat?',
            choices: [
              {
                label: '🐸 A green frog',
                keywords: ['frog', 'toad', 'ribbit', 'green', 'one', 'first'],
                reaction: 'You got it! The little green frog croaked happily and showed Bobík the path home.',
                nextNode: 'pri_dome'
              },
              {
                label: '🐱 A cat',
                keywords: ['cat', 'kitty', 'meow', 'two', 'second'],
                reaction: 'Cats do not like cold pond water! It was a green frog who showed Bobík the path home.',
                nextNode: 'pri_dome'
              }
            ]
          },
          luka: {
            chapter: 'Chapter 2 — On the Meadow',
            emojis: '🌻🐮🐝',
            soundId: 'krava',
            text: 'On the sunny meadow, a friendly cow mooed under a tree, while busy little insects buzzed from flower to flower making sweet honey.',
            question: 'Who goes bzzz-bzzz and makes golden honey? A busy bee or an owl?',
            choices: [
              {
                label: '🐝 A busy bee',
                keywords: ['bee', 'buzz', 'honey', 'one', 'first'],
                reaction: 'Yes, well done! The busy bee buzzed and guided Bobík right back to his garden gate.',
                nextNode: 'pri_dome'
              },
              {
                label: '🦉 An owl',
                keywords: ['owl', 'hoot', 'two', 'second'],
                reaction: 'Owls sleep during the day! It was a busy bee who guided Bobík back to his garden.',
                nextNode: 'pri_dome'
              }
            ]
          },
          pri_dome: {
            chapter: 'Chapter 3 — Before Dinner',
            emojis: '🏡🐾🧼',
            soundId: 'zvoncek',
            text: 'Bobík rang the doorbell and smelled yummy dinner in the kitchen. But after his long adventure, his paws were covered in mud!',
            question: 'What must Bobík and every child do before eating? Wash hands and paws with soap, or eat with muddy paws?',
            choices: [
              {
                label: '🧼 Wash with warm water and soap',
                keywords: ['wash', 'soap', 'water', 'clean', 'hands', 'paws', 'one', 'first'],
                reaction: 'Wonderful! Washing our hands with soap before meals keeps us clean and healthy.',
                nextNode: 'koniec'
              },
              {
                label: '🥣 Eat with muddy paws',
                keywords: ['eat', 'muddy', 'dirty', 'now', 'two', 'second'],
                reaction: 'Oh no, muddy paws could give him a tummy ache! Bobík washed his paws nicely with soap first.',
                nextNode: 'koniec'
              }
            ]
          },
          koniec: {
            chapter: 'The End ⭐',
            emojis: '🐶🥣⭐',
            soundId: 'klavir',
            isEnd: true,
            text: 'With clean paws, Bobík ate his dinner and curled up in his cozy bed. Thanks to you, he made it home safely!',
            question: 'Did you enjoy the story? Say "next story" for another tale, or "home" to go back to topics.'
          }
        }
      },
      {
        id: 'zachranari',
        dayIndex: 1,
        badge: 'Story 2 • Safety & Helping',
        emoji: '🚑',
        image: 'images/stories/zachranari.svg',
        title: 'The Helpful Ambulance & Fire Truck',
        subtitle: 'A story about rescue heroes who hurry to help',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: 'Chapter 1',
            emojis: '🚑🚒🏙️',
            soundId: 'telefon',
            text: 'At the rescue station, the red telephone rang! A kindergarten teacher called: a tiny kitten was stuck high in a tree, and little Tommy scraped his knee.',
            question: 'Which rescue vehicle should go first? The red fire truck with a ladder, or the white ambulance with a doctor?',
            choices: [
              {
                label: '🚒 The red fire truck',
                keywords: ['fire', 'truck', 'red', 'ladder', 'one', 'first'],
                reaction: 'Great! The firefighters started the big red fire truck with a tall ladder!',
                nextNode: 'cesta_hasici'
              },
              {
                label: '🚑 The white ambulance',
                keywords: ['ambulance', 'white', 'doctor', 'two', 'second'],
                reaction: 'Awesome! The paramedics jumped into the white ambulance with their first-aid kit!',
                nextNode: 'cesta_hasici'
              }
            ]
          },
          cesta_hasici: {
            chapter: 'Chapter 2 — On the Road',
            emojis: '🚒🚗🛣️',
            soundId: 'hasici',
            text: 'The rescue truck turned on its blue flashing lights and loud siren! Ahead on the road was a little car.',
            question: 'What should the car driver do when hearing a siren? Pull over to the side to clear the way, or block the middle of the road?',
            choices: [
              {
                label: '🚗 Pull over and clear the way',
                keywords: ['pull', 'clear', 'side', 'way', 'move', 'one', 'first'],
                reaction: 'Spot on! Every car must clear the way so rescue heroes can arrive quickly.',
                nextNode: 'zachrana'
              },
              {
                label: '🛑 Block the road',
                keywords: ['block', 'stay', 'middle', 'stop', 'two', 'second'],
                reaction: 'Blocking the road would slow them down! The driver safely pulled over to let the rescuers pass.',
                nextNode: 'zachrana'
              }
            ]
          },
          zachrana: {
            chapter: 'Chapter 3 — At the Kindergarten',
            emojis: '🐱🩹👧',
            soundId: 'macka',
            text: 'The firefighters climbed the ladder and rescued the kitten, who purred happily. The doctor cleaned Tommy’s knee and put a cheerful sticker bandage on it.',
            question: 'What is the polite word we say when someone helps us? Say "Thank you", or walk away quietly?',
            choices: [
              {
                label: '❤️ Say "Thank you!"',
                keywords: ['thank', 'thanks', 'polite', 'one', 'first'],
                reaction: 'Wonderful! Saying "Thank you!" made the rescue team smile from ear to ear.',
                nextNode: 'koniec'
              },
              {
                label: '😶 Walk away quietly',
                keywords: ['walk', 'quiet', 'nothing', 'two', 'second'],
                reaction: 'Polite kids always remember the magic words! Everyone cheered: "Thank you, rescue heroes!"',
                nextNode: 'koniec'
              }
            ]
          },
          koniec: {
            chapter: 'The End ⭐',
            emojis: '🚑🚒⭐',
            soundId: 'trubka',
            isEnd: true,
            text: 'The kitten got a bowl of milk, Tommy smiled again, and the rescue heroes returned to their station. You learned all about road safety and kindness!',
            question: 'Want to hear another story? Say "next story" or "home".'
          }
        }
      },
      {
        id: 'kvapka',
        dayIndex: 2,
        badge: 'Story 3 • Nature & Weather',
        emoji: '⛈️',
        image: 'images/stories/kvapka.svg',
        title: 'Journey of a Little Raindrop',
        subtitle: 'Discover why flowers and frogs love the rain',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: 'Chapter 1',
            emojis: '☁️💧🌈',
            soundId: 'dazd',
            text: 'High in the sky inside a fluffy cloud lived a little raindrop named Pearl. When the cloud grew full, Pearl floated down toward the earth.',
            question: 'Where should Pearl land? On a thirsty flower in the garden, or in a forest pond?',
            choices: [
              {
                label: '🌷 On a thirsty flower',
                keywords: ['flower', 'garden', 'thirsty', 'plant', 'one', 'first'],
                reaction: 'Lovely! Pearl landed gently on the petals of a thirsty garden flower.',
                nextNode: 'zahradka'
              },
              {
                label: '🐸 In a forest pond',
                keywords: ['pond', 'water', 'forest', 'frog', 'two', 'second'],
                reaction: 'Splash! Pearl landed in the forest pond, making happy ripples on the water.',
                nextNode: 'zahradka'
              }
            ]
          },
          zahradka: {
            chapter: 'Chapter 2 — Growing Strong',
            emojis: '🌷🌞🐝',
            soundId: 'vcielka',
            text: 'The thirsty flower drank the fresh rainwater, stood tall, and bloomed brightly. Soon a happy bee came buzzing by.',
            question: 'What do flowers and trees need to grow? Water and sunshine, or candy and chocolate?',
            choices: [
              {
                label: '💧🌞 Water and sunshine',
                keywords: ['water', 'sun', 'sunshine', 'rain', 'light', 'one', 'first'],
                reaction: 'Exactly right! Plants drink rainwater through their roots and grow tall in the warm sun.',
                nextNode: 'duha'
              },
              {
                label: '🍬 Candy and chocolate',
                keywords: ['candy', 'chocolate', 'sweets', 'two', 'second'],
                reaction: 'Haha, kids love candy, but flowers drink fresh rainwater and need warm sunshine!',
                nextNode: 'duha'
              }
            ]
          },
          duha: {
            chapter: 'The End ⭐',
            emojis: '🌈☀️🎼',
            soundId: 'xylofon',
            isEnd: true,
            text: 'When the rain stopped, the golden sun peeked out and painted a colorful rainbow across the sky! Now you know how rain helps nature grow.',
            question: 'Did you like Pearl’s journey? Say "next story" or "home".'
          }
        }
      }
    ]
  };

  function getStories(lang = 'sk') {
    return STORIES[lang] || STORIES.sk;
  }

  function getStoryOfTheDayIndex(lang = 'sk') {
    const list = getStories(lang);
    const dayOfYear = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
    return dayOfYear % list.length;
  }

  /**
   * Vyhľadá odpoveď v Knowledge Base (RAG), ak sa dieťa počas rozprávky opýta zvedavú otázku.
   * Deleguje na centrálny modul RagEngine.
   */
  if (window.Pocuvajko.RagEngine) {
    window.Pocuvajko.RagEngine.setFallbackData(KNOWLEDGE_BASE);
  }

  function queryKnowledgeBase(alternatives, lang = 'sk', normalizeFn) {
    if (window.Pocuvajko.RagEngine) {
      const hit = window.Pocuvajko.RagEngine.query(alternatives, { lang, normalizeFn });
      return hit ? hit.answer : null;
    }
    const kb = KNOWLEDGE_BASE[lang] || KNOWLEDGE_BASE.sk;
    for (const raw of alternatives) {
      const clean = normalizeFn ? normalizeFn(raw) : String(raw).toLowerCase();
      if (!clean) continue;
      for (const entry of kb) {
        for (const kw of entry.keywords) {
          const normKw = normalizeFn ? normalizeFn(kw) : kw.toLowerCase();
          if (!normKw) continue;
          const parts = normKw.split(' ').filter(Boolean);
          if (clean.includes(normKw) || (parts.length > 1 && parts.every((p) => clean.includes(p)))) {
            return entry.answer;
          }
        }
      }
    }
    return null;
  }

  /**
   * Napáruje odpoveď dieťaťa na jednu z možností (choices) v aktuálnej kapitole rozprávky.
   */
  function matchStoryChoice(alternatives, choices = [], normalizeFn) {
    if (!choices.length) return null;
    for (const raw of alternatives) {
      const clean = normalizeFn ? normalizeFn(raw) : String(raw).toLowerCase();
      if (!clean) continue;
      const words = clean.split(' ');

      let bestChoice = null;
      let bestScore = 0;

      choices.forEach((choice) => {
        let score = 0;
        const kws = (choice.keywords || []).map((k) => (normalizeFn ? normalizeFn(k) : k.toLowerCase()));
        for (const kw of kws) {
          if (!kw) continue;
          if (clean === kw || words.includes(kw)) {
            score = Math.max(score, 100);
          } else if (kw.length >= 3 && clean.includes(kw)) {
            score = Math.max(score, 85);
          } else {
            for (const w of words) {
              if (w.length >= 4 && kw.length >= 4 && w.slice(0, 4) === kw.slice(0, 4)) {
                score = Math.max(score, 72);
              }
            }
          }
        }
        if (score > bestScore) {
          bestScore = score;
          bestChoice = choice;
        }
      });

      if (bestChoice && bestScore >= 65) {
        return bestChoice;
      }
    }
    return null;
  }

  /**
   * Vráti normovaný lokálny dátum (polnoc) a kľúč YYYY-MM-DD.
   */
  function toLocalMidnight(date = new Date()) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function toDateKey(date = new Date()) {
    const d = toLocalMidnight(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  /**
   * Vráti deterministický index rozprávky pre konkrétny kalendárny deň.
   */
  function getStoryIndexForDate(date = new Date(), lang = 'sk') {
    const list = getStories(lang);
    if (!list.length) return 0;
    const d = toLocalMidnight(date);
    const utcDayNum = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    return ((utcDayNum % list.length) + list.length) % list.length;
  }

  function getStoryForDate(date = new Date(), lang = 'sk') {
    const list = getStories(lang);
    if (!list.length) return null;
    return list[getStoryIndexForDate(date, lang)];
  }

  /**
   * Vráti 7 dní aktuálneho týždňa (Pondelok – Nedeľa) s priradenou rozprávkou a stavom (past / today / tomorrow / future).
   */
  function getCurrentWeekCalendar(lang = 'sk', now = new Date()) {
    const today = toLocalMidnight(now);
    const jsDay = today.getDay(); // 0 = Ne, 1 = Po ... 6 = So
    const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
    const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + diffToMonday);

    const locale = lang === 'en' ? 'en-GB' : 'sk-SK';
    const dayNames = lang === 'en'
      ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      : ['Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota', 'Nedeľa'];

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const diffDays = Math.round((d.getTime() - today.getTime()) / 86400000);
      let status = 'past';
      if (diffDays === 0) status = 'today';
      else if (diffDays === 1) status = 'tomorrow';
      else if (diffDays > 1) status = 'future';

      const story = getStoryForDate(d, lang);
      days.push({
        date: d,
        dateKey: toDateKey(d),
        dayName: dayNames[i],
        shortDate: `${d.getDate()}. ${d.getMonth() + 1}.`,
        fullDate: d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }),
        status,
        locked: diffDays > 0,
        story
      });
    }
    return days;
  }

  /**
   * Vráti archív rozprávok z predošlých dní (posledných N dní pred dneškom, zoradené od včerajška dozadu).
   */
  function getPastStoriesArchive(lang = 'sk', daysBack = 10, now = new Date()) {
    const today = toLocalMidnight(now);
    const locale = lang === 'en' ? 'en-GB' : 'sk-SK';
    const items = [];
    for (let i = 1; i <= daysBack; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const story = getStoryForDate(d, lang);
      if (!story) continue;
      items.push({
        date: d,
        dateKey: toDateKey(d),
        dayName: d.toLocaleDateString(locale, { weekday: 'long' }),
        shortDate: `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`,
        story
      });
    }
    return items;
  }

  window.Pocuvajko.StoriesData = {
    STORIES,
    KNOWLEDGE_BASE,
    getStories,
    getStoryOfTheDayIndex,
    getStoryForDate,
    getCurrentWeekCalendar,
    getPastStoriesArchive,
    toDateKey,
    queryKnowledgeBase,
    matchStoryChoice
  };
})();
