/**
 * Počúvajko — Interaktívne rozprávky na každý deň (7 príbehov s poučením a zvukmi priamo v texte)
 * + napojenie na centrálny RagEngine.
 * Podporuje slovenčinu (sk) aj angličtinu (en).
 */
(() => {
  window.Pocuvajko = window.Pocuvajko || {};

  // Záložná Knowledge Base (ak sa nenačíta data/knowledge-base.json na file:// protokole)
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

  // ==================== 7 INTERAKTÍVNYCH ROZPRÁVOK S POUČENÍM A ZVUKMI V TEXTE ====================
  const STORIES = {
    sk: [
      // 1. PONDELOK
      {
        id: 'bobik',
        dayIndex: 0,
        badge: 'Pondelok • Zvieratká a čistota',
        emoji: '🐶',
        image: 'images/stories/bobik.svg',
        title: 'O zatúlanom psíkovi Bobíkovi',
        subtitle: 'Poučenie: Pred jedlom si vždy umyjeme rúčky a priatelia nám ukážu cestu.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: '1. kapitola',
            emojis: '🐶🏡🦋',
            segments: [
              { text: 'Kde bolo, tam bolo, v malom domčeku pri lese býval veselý psík Bobík.', soundAfter: 'pes' },
              { text: 'Jedného rána uvidel farebného motýlika, rozbehol sa za ním a zrazu zistil, že sa zatúlal ďaleko od svojho domčeka.' }
            ],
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
                keywords: ['luka', 'luku', 'luky', 'zelen', 'trava', 'slnko', 'slnec', 'kvet', 'druha', 'dva'],
                reaction: 'Super, Bobík sa rozbehol po mäkkej trávičke na slnečnú zelenú lúku!',
                nextNode: 'luka'
              }
            ]
          },
          les: {
            chapter: '2. kapitola — V lese',
            emojis: '🌲🦉🐸',
            segments: [
              { text: 'V lese šumelo lístie a z vysokého dubu sa ozvala múdra teta sovička.', soundAfter: 'sova' },
              { text: 'Povedala Bobíkovi: „Domov sa dostaneš, ak spoznáš kamošku, ktorá práve zakvákala pri rybníčku.“', soundAfter: 'zaba' }
            ],
            question: 'Počul si ten zvuk pri vode? Kto to tam skáče do rybníčka? Zelená žabka, alebo mačička?',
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
                reaction: 'Mačička veru pri rybníčku nebola, tá nemá rada studenú vodu! Bola to zelená žabka, ktorá Bobíkovi ukázala cestu k domčeku.',
                nextNode: 'pri_dome'
              }
            ]
          },
          luka: {
            chapter: '2. kapitola — Na lúke',
            emojis: '🌻🐮🐝',
            segments: [
              { text: 'Na slnečnej lúke sa pod stromom pásla dobrá kravička Malina.', soundAfter: 'krava' },
              { text: 'Okolo kvietkov tam usilovne lietal malý pruhovaný chrobáčik, ktorý zbiera sladký nektár.', soundAfter: 'vcielka' }
            ],
            question: 'Hádaj, kto to zabzučal z kvietka na kvietok a ukazuje Bobíkovi cestu domov? Včielka, alebo sovička?',
            choices: [
              {
                label: '🐝 Usilovná včielka',
                keywords: ['vcela', 'vcielka', 'sielka', 'siela', 'bzz', 'med', 'cmeliak', 'prva', 'jedna'],
                reaction: 'Áno, uhádol si! Usilovná včielka zabzučala a priviedla Bobíka rovno k záhradke pri jeho domčeku.',
                nextNode: 'pri_dome'
              },
              {
                label: '🦉 Sovička',
                keywords: ['sova', 'sovicka', 'hu', 'druha', 'dva'],
                reaction: 'Sovička cez deň spinká v lese! Na lúke bzučala usilovná včielka, ktorá Bobíka priviedla až k jeho domčeku.',
                nextNode: 'pri_dome'
              }
            ]
          },
          pri_dome: {
            chapter: '3. kapitola — Pred večerou',
            emojis: '🏡🐾🧼',
            segments: [
              { text: 'Bobík pribehol k dverám domčeka a pri dverách veselo zazvonil zvonček.', soundAfter: 'zvoncek' },
              { text: 'Z kuchyne rozvoniavala chutná večera, lenže po dlhom výlete mal Bobík celé labky zablatené od hliny!' }
            ],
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
            chapter: 'Koniec a poučenie ⭐',
            emojis: '🐶🥣⭐',
            isEnd: true,
            segments: [
              { text: 'Bobík si v kúpeľni pustil teplú sprchu,', soundAfter: 'sprcha' },
              { text: 'čisto si umyl labky, chutne sa napapal a pri nežných tónoch klavíra', soundAfter: 'klavir' },
              { text: 'spokojne zaspinkal. Poučenie: Keď sa stratíme, nebojíme sa poprosiť o pomoc, a pred jedlom dbáme na čisté rúčky!' }
            ],
            question: 'Páčila sa ti rozprávka o Bobíkovi? Povedz „ďalšia rozprávka“ pre iný odomknutý príbeh, alebo „domov“ pre návrat na témy.'
          }
        }
      },

      // 2. UTOROK
      {
        id: 'zachranari',
        dayIndex: 1,
        badge: 'Utorok • Bezpečnosť a pomoc',
        emoji: '🚑',
        image: 'images/stories/zachranari.svg',
        title: 'Ako sanitka a hasiči pomáhali',
        subtitle: 'Poučenie: Záchranárom uvoľníme cestu a za pomoc pekne poďakujeme.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: '1. kapitola',
            emojis: '🚑🚒🏙️',
            segments: [
              { text: 'V záchranárskej stanici bolo pokojné ráno, keď zrazu nahlas zazvonil červený telefón!', soundAfter: 'telefon' },
              { text: 'Volala pani učiteľka zo škôlky: vysoko na strome uviazlo malé mačiatko a malý Tomáško si pri behu odrel kolienko.' }
            ],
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
            chapter: '2. kapitola — Cesta hasičov',
            emojis: '🚒🚗🛣️',
            segments: [
              { text: 'Veľké hasičské auto zaplo modrý majáčik a hlasnú sirénu.', soundAfter: 'hasici' },
              { text: 'Pred nimi na ceste išlo osobné autíčko,', soundAfter: 'auto' },
              { text: 'ktoré hneď počulo, že sa blížia záchranári.' }
            ],
            question: 'Čo musí urobiť šofér v autíčku, keď počuje húkať hasičov? Bezpečne uhnúť na kraj cesty, alebo zostať stáť v strede?',
            choices: [
              {
                label: '🚗 Bezpečne uhnúť na kraj cesty',
                keywords: ['uhnut', 'kraj', 'uvolnit', 'cestu', 'bokom', 'nabok', 'pustit', 'prva', 'jedna'],
                reaction: 'Správne! Všetky autá musia záchranárom uvoľniť cestu, aby prišli na pomoc včas.',
                nextNode: 'zachrana'
              },
              {
                label: '🛑 Zostať stáť v strede cesty',
                keywords: ['zostat', 'stat', 'stred', 'zavadzat', 'druha', 'dva'],
                reaction: 'V strede cesty by záchranárom zavadzalo! Šofér radšej pekne uhol nabok a pustil hasičov dopredu.',
                nextNode: 'zachrana'
              }
            ]
          },
          cesta_sanitka: {
            chapter: '2. kapitola — Cesta sanitky',
            emojis: '🚑🚗🛣️',
            segments: [
              { text: 'Biela sanitka sa rozbehla ulicou a pustila prenikavé húkanie.', soundAfter: 'sanitka' },
              { text: 'Pred ňou išlo malé autíčko,', soundAfter: 'auto' },
              { text: 'ktorého vodič hneď začul záchranársku sirénu.' }
            ],
            question: 'Čo má urobiť vodič, keď počuje húkať sanitku? Uvoľniť jej cestu na kraji vozovky, alebo ju nepustiť?',
            choices: [
              {
                label: '🚗 Uvoľniť cestu na kraji vozovky',
                keywords: ['uvolnit', 'uhnut', 'kraj', 'pustit', 'nabok', 'prva', 'jedna'],
                reaction: 'Presne tak! Vodič bezpečne uhol ku krajnici a sanitka bola pri škôlke raz-dva.',
                nextNode: 'zachrana'
              },
              {
                label: '🛑 Nepustiť sanitku',
                keywords: ['nepustit', 'stat', 'zostat', 'druha', 'dva'],
                reaction: 'Sanitka sa ponáhľa pomáhať, preto ju vždy pustíme! Vodič ohľaduplne uhol na kraj cesty.',
                nextNode: 'zachrana'
              }
            ]
          },
          zachrana: {
            chapter: '3. kapitola — V škôlke',
            emojis: '🐱🩹👧',
            segments: [
              { text: 'Hasiči vyložili rebrík a opatrne zniesli dolu malé mačiatko, ktoré od radosti zamňaukalo.', soundAfter: 'macka' },
              { text: 'Pán doktor vyčistil Tomáškovi kolienko, nalepil mu veselú náplasť s obrázkom a z dvora sa ozval radostný detský smiech.', soundAfter: 'smiech' }
            ],
            question: 'Aké čarovné slovíčko povieme záchranárom a pánovi doktorovi, keď nám pomôžu? Pekne poďakujeme slovom „Ďakujeme“, alebo odídeme bez slova?',
            choices: [
              {
                label: '❤️ Povedať „Ďakujeme!“',
                keywords: ['dakujem', 'dakujeme', 'podakovat', 'pekne', 'slusne', 'prva', 'jedna'],
                reaction: 'Krásne! Deti zborovo zavolali „Ďakujeme!“ a záchranári sa od radosti usmiali.',
                nextNode: 'koniec'
              },
              {
                label: '😶 Odísť bez slova',
                keywords: ['odist', 'ticho', 'nic', 'bez slova', 'druha', 'dva'],
                reaction: 'Slušné detičky na čarovné slovíčko nikdy nezabudnú! Všetci spolu pekne zavolali: „Ďakujeme, záchranári!“',
                nextNode: 'koniec'
              }
            ]
          },
          koniec: {
            chapter: 'Koniec a poučenie ⭐',
            emojis: '🚑🚒⭐',
            isEnd: true,
            segments: [
              { text: 'Mačiatko dostalo misku mliečka a na počesť statočných záchranárov slávnostne zaznela trúbka.', soundAfter: 'trubka' },
              { text: 'Poučenie: Sanitke a hasičom vždy uvoľníme cestu, v núdzi volajú dospelí číslo 112 a za každú pomoc slušne poďakujeme!' }
            ],
            question: 'Chceš si vypočuť inú odomknutú rozprávku? Povedz „ďalšia rozprávka“ alebo „domov“.'
          }
        }
      },

      // 3. STREDA
      {
        id: 'kvapka',
        dayIndex: 2,
        badge: 'Streda • Príroda a počasie',
        emoji: '⛈️',
        image: 'images/stories/kvapka.svg',
        title: 'Putovanie dažďovej kvapky Perličky',
        subtitle: 'Poučenie: Dáždik dáva vlahu celej prírode a my sa doň teplo oblečieme.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: '1. kapitola',
            emojis: '☁️💧🌈',
            segments: [
              { text: 'Vysoko na oblohe v bielom obláčiku bývala malá dažďová kvapka Perlička. Keď obláčik oťažel, spustil sa na zem tichý dáždik.', soundAfter: 'dazd' },
              { text: 'Perlička zavolala „Jupí!“ a letela dolu potešiť prírodu.' }
            ],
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
            segments: [
              { text: 'Kvietok mal od tepla zvesené lístky, no len čo sa napil čerstvej vody, vystrel sa k oblohe. Hneď k nemu priletela usilovná včielka', soundAfter: 'vcielka' },
              { text: 'a radostne okolo kvietka zatancovala.' }
            ],
            question: 'Čo potrebuje každý kvietok a stromček, aby mohol rásť? Čistú vodu a slniečko, alebo cukríky a čokoládu?',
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
            segments: [
              { text: 'Pri lesnom jazierku sedela malá zelená žabka', soundAfter: 'zaba' },
              { text: 'a z osviežujúceho dažďa sa veľmi tešila. Vyskočila na veľký list lekna a zaspievala veselú pesničku.' }
            ],
            question: 'Čo si musíme obliecť a zobrať my deti, keď ideme von do dažďa, aby sme nezmokli? Pršiplášť, gumáky a dáždnik, alebo letné plavky?',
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
            chapter: 'Koniec a poučenie ⭐',
            emojis: '🌈☀️🎼',
            isEnd: true,
            segments: [
              { text: 'Keď dáždik ustal, vykuklo teplé slniečko a na oblohe zažiarila sedemfarebná dúha čarovná ako zvonkohra xylofónu.', soundAfter: 'xylofon' },
              { text: 'Poučenie: Každá kvapka vody je pre kvietky, stromy aj zvieratká vzácnym darom, preto si vodu vážime a neplytváme ňou!' }
            ],
            question: 'Páčilo sa ti putovanie kvapky Perličky? Povedz „ďalšia rozprávka“ alebo „domov“.'
          }
        }
      },

      // 4. ŠTVRTOK (odomkne sa 2026-12-03)
      {
        id: 'farma',
        dayIndex: 3,
        availableFrom: '2026-12-03',
        badge: 'Štvrtok • Priateľstvo na dvore',
        emoji: '🐔',
        image: 'images/stories/farma.svg',
        title: 'Stratené vajíčko na veselom dvore',
        subtitle: 'Poučenie: Dobrí kamaráti si v núdzi vždy navzájom pomôžu.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: '1. kapitola',
            emojis: '🐓🐔🥚',
            segments: [
              { text: 'Skoro ráno vyskočil na drevený plot pyšný kohútik', soundAfter: 'kohut' },
              { text: 'a zobudil celý gazdovský dvor. Biela sliepočka', soundAfter: 'sliepocka' },
              { text: 'však bola smutná, lebo sa jej zo slameného hniezda zakotúľalo biele vajíčko.' }
            ],
            question: 'Koho sa sliepočka opýta na vajíčko ako prvého? Rýchleho koníka pri ohrade, alebo kučeravú ovečku na pažiti?',
            choices: [
              {
                label: '🐴 Hnedého koníka pri ohrade',
                keywords: ['kon', 'konik', 'ohrad', 'plot', 'hnedy', 'prva', 'jedna'],
                reaction: 'Výborne! Sliepočka cupitala rovno k drevenej ohrade za koníkom.',
                nextNode: 'ohrada'
              },
              {
                label: '🐑 Kučeravú ovečku na pažiti',
                keywords: ['ovca', 'ovecka', 'kucerav', 'biela', 'pazit', 'luka', 'druha', 'dva'],
                reaction: 'Skvelý nápad! Sliepočka sa vybrala na mäkkú trávičku za ovečkou.',
                nextNode: 'pazit'
              }
            ]
          },
          ohrada: {
            chapter: '2. kapitola — Pri ohrade',
            emojis: '🐴🐮🌾',
            segments: [
              { text: 'Pri ohrade stál ušľachtilý hnedý koník,', soundAfter: 'konik' },
              { text: 'ktorý prikývol hrivou a povedal: „Videl som biele vajíčko kotúľať sa k senníku, kde odpočíva teta kravička.“', soundAfter: 'krava' }
            ],
            question: 'Ako sa slušne opýtame tety kravičky, či nevidela vajíčko? S úsmevom poprosíme „Prosím ťa, pomôžeš nám?“, alebo na ňu budeme kričať?',
            choices: [
              {
                label: '💛 Slušne poprosiť o pomoc',
                keywords: ['slusne', 'prosim', 'poprosit', 'pekne', 'pomozes', 'usmev', 'prva', 'jedna'],
                reaction: 'Presne tak! Na milé slovíčko „prosím“ každý rád pomôže.',
                nextNode: 'sennik'
              },
              {
                label: '😠 Hlasno kričať',
                keywords: ['kricat', 'krik', 'hnevat', 'skaredo', 'druha', 'dva'],
                reaction: 'Krikom by sme kravičku vyľakali! Sliepočka radšej milo a slušne poprosila o pomoc.',
                nextNode: 'sennik'
              }
            ]
          },
          pazit: {
            chapter: '2. kapitola — Na pažiti',
            emojis: '🐑🐶🌾',
            segments: [
              { text: 'Na zelenej pažiti sa pásla mäkučká biela ovečka.', soundAfter: 'ovecka' },
              { text: 'Hneď privolala verného strážneho psíka,', soundAfter: 'pes' },
              { text: 'ktorý svojím šikovným ňufáčikom vyňuchal stopu až k teplému senníku!' }
            ],
            question: 'Čo urobíme, keď nám kamaráti takto ochotne pomáhajú hľadať? Pôjdeme k senníku všetci spolu, alebo sa budeme hádať?',
            choices: [
              {
                label: '🤝 Ísť k senníku všetci spolu',
                keywords: ['spolu', 'vsetci', 'kamarat', 'pomahat', 'sennik', 'prva', 'jedna'],
                reaction: 'Úžasné! Keď držíme spolu, každá úloha ide oveľa ľahšie.',
                nextNode: 'sennik'
              },
              {
                label: '😤 Hádať sa na dvore',
                keywords: ['hadat', 'bit', 'hnevat', 'sam', 'druha', 'dva'],
                reaction: 'Hádaním by sme vajíčko nenašli! Zvieratká sa pekne chytili za labky a krídla a vybrali sa k senníku spolu.',
                nextNode: 'sennik'
              }
            ]
          },
          sennik: {
            chapter: 'Koniec a poučenie ⭐',
            emojis: '🐔🐣💛',
            isEnd: true,
            segments: [
              { text: 'V mäkkom sene pri senníku ležalo vajíčko úplne celé a v bezpečí! Sliepočka', soundAfter: 'sliepocka' },
              { text: 'ho radostne zohriala pod krídlom a celý dvor sa rozosmial od radosti.', soundAfter: 'smiech' },
              { text: 'Poučenie: Dobrí priatelia si v ťažkej chvíli vždy pomôžu a slušné slovíčko „prosím“ otvára všetky srdiečka!' }
            ],
            question: 'Páčila sa ti rozprávka zo zvieracieho dvora? Povedz „ďalšia rozprávka“ alebo „domov“.'
          }
        }
      },

      // 5. PIATOK (odomkne sa 2026-12-04)
      {
        id: 'kapitan',
        dayIndex: 4,
        availableFrom: '2026-12-04',
        badge: 'Piatok • Cestovanie a trpezlivosť',
        emoji: '🚢',
        image: 'images/stories/kapitan.svg',
        title: 'Malý námorník a spievajúci maják',
        subtitle: 'Poučenie: Trpezlivosť a pozorné počúvanie nás bezpečne dovedú do cieľa.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: '1. kapitola',
            emojis: '🚂🚢⚓',
            segments: [
              { text: 'Malý námorník Kubko pricestoval do prístavu ranným vláčikom.', soundAfter: 'vlak' },
              { text: 'V prístave už na neho čakala veľká červeno-biela loď,', soundAfter: 'lod' },
              { text: 'ktorá mala odviezť darčeky deťom na blízky ostrovček.' }
            ],
            question: 'Čo si musí Kubko pred plavbou na lodi obliecť pre bezpečnosť? Záchrannú plávaciu vestu, alebo ťažký zimný kožuch?',
            choices: [
              {
                label: '🦺 Záchrannú plávaciu vestu',
                keywords: ['vesta', 'vestu', 'zachrann', 'plavac', 'bezpecn', 'prva', 'jedna'],
                reaction: 'Výborne! Na loďke a člne si vždy obliekame záchrannú vestu, aby sme boli na vode v bezpečí.',
                nextNode: 'plavba'
              },
              {
                label: '🧥 Ťažký zimný kožuch',
                keywords: ['kozuch', 'zimny', 'kabát', 'tazky', 'druha', 'dva'],
                reaction: 'Ťažký kožuch sa na vodu nehodí! Kubko si zodpovedne zapol oranžovú záchrannú vestu.',
                nextNode: 'plavba'
              }
            ]
          },
          plavba: {
            chapter: '2. kapitola — Hmla na mori',
            emojis: '🌫️✈️🔔',
            segments: [
              { text: 'Vysoko nad oblakmi preletelo rýchle lietadlo,', soundAfter: 'lietadlo' },
              { text: 'no dolu nad hladinou sa zrazu rozprestrela biela hmla. Z ostrova sa však cez hmlu ozýval jasný zvonček na majáku!', soundAfter: 'zvoncek' }
            ],
            question: 'Ako Kubko v hmle bezpečne nájde prístav na ostrove? Bude trpezlivo a ticho počúvať zvuk zvončeka z majáka, alebo bude bezhlavo krútiť kormidlom?',
            choices: [
              {
                label: '👂 Trpezlivo počúvať zvonček z majáka',
                keywords: ['pocuvat', 'trpezliv', 'ticho', 'zvoncek', 'majak', 'usi', 'sluch', 'prva', 'jedna'],
                reaction: 'Múdre rozhodnutie! Kubko pozorne nastražil ušká a viedol loďku presne za cenganím majáka.',
                nextNode: 'pristav'
              },
              {
                label: '🌀 Bezhlavo krútiť kormidlom',
                keywords: ['krutit', 'rychlo', 'bezhlavo', 'kormidlo', 'druha', 'dva'],
                reaction: 'Náhlivosťou by zablúdil! Kubko sa radšej upokojil, pozorne počúval zvonček z majáka a plával pomaly a isto.',
                nextNode: 'pristav'
              }
            ]
          },
          pristav: {
            chapter: 'Koniec a poučenie ⭐',
            emojis: '🚢🏝️🎁',
            isEnd: true,
            segments: [
              { text: 'Hmla sa rozplynula a veľká loď', soundAfter: 'lod' },
              { text: 'šťastne zakotvila pri ostrove! Deti na móle vítali Kubka radostným smiechom.', soundAfter: 'smiech' },
              { text: 'Poučenie: Keď sme trpezliví, rozvážni a pozorne počúvame svoje okolie, zvládneme každú prekážku!' }
            ],
            question: 'Páčila sa ti plavba malého námorníka? Povedz „ďalšia rozprávka“ alebo „domov“.'
          }
        }
      },

      // 6. SOBOTA (odomkne sa 2026-12-05)
      {
        id: 'koncert',
        dayIndex: 5,
        availableFrom: '2026-12-05',
        badge: 'Sobota • Hudba a spolupráca',
        emoji: '🎸',
        image: 'images/stories/koncert.svg',
        title: 'Veľký lesný koncert pod hviezdami',
        subtitle: 'Poučenie: Keď sa počúvame a spolupracujeme, dokážeme vytvoriť krásu.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: '1. kapitola',
            emojis: '🦉🥁🎸',
            segments: [
              { text: 'Keď sa nad lesnou čistinkou rozsvietili prvé hviezdičky, múdra sovička', soundAfter: 'sova' },
              { text: 'pozvala zvieratká na večerný koncert. Medveď priniesol veľký bubon', soundAfter: 'bubon' },
              { text: 'a veverička drevenú gitaru.', soundAfter: 'gitara' }
            ],
            question: 'Na začiatku však každý hral príliš nahlas sám pre seba a vznikol lomoz! Čo musia hudobníci urobiť, aby pesnička znela krásne? Počúvať jeden druhého a hrať spolu do rytmu, alebo sa prekrikovať?',
            choices: [
              {
                label: '🎶 Počúvať sa navzájom a hrať spolu',
                keywords: ['pocuvat', 'spolu', 'rytmus', 'rytmu', 'pekne', 'spoluprac', 'prva', 'jedna'],
                reaction: 'Výborne! Zvieratká sa na seba usmiali, stíšili sa a začali pozorne vnímať rytmus svojich kamarátov.',
                nextNode: 'melodia'
              },
              {
                label: '📢 Prekrikovať jeden druhého',
                keywords: ['prekrikovat', 'nahlas', 'lomoz', 'hlucne', 'druha', 'dva'],
                reaction: 'Prekrikovaním by z toho bola len hádka! Zvieratká radšej stíšili dych a začali sa navzájom počúvať.',
                nextNode: 'melodia'
              }
            ]
          },
          melodia: {
            chapter: '2. kapitola — Plachý ježko',
            emojis: '🦔🪈🎹',
            segments: [
              { text: 'Pod kríčkom sedel malý plachý ježko a v labkách držal jemnú flautu.', soundAfter: 'flauta' },
              { text: 'Hanbil sa pridať ku klavíru,', soundAfter: 'klavir' },
              { text: 'lebo si myslel, že je príliš maličký.' }
            ],
            question: 'Ako zvieratká podporia hanblivého ježka? Milo ho povzbudia a dajú mu priestor zahrať, alebo sa mu vysmejú?',
            choices: [
              {
                label: '💛 Milo ježka povzbudiť',
                keywords: ['povzbudit', 'milo', 'pozvat', 'podporit', 'neboj', 'zahrat', 'prva', 'jedna'],
                reaction: 'Krásne gesto! Sovička žmurkla a povedala: „Poď medzi nás, ježko, tvoja flauta nám tu presne chýba!“',
                nextNode: 'finale'
              },
              {
                label: '🙈 Vysmiať sa mu',
                keywords: ['vysmiat', 'posmievat', 'nechceme', 'prec', 'druha', 'dva'],
                reaction: 'Posmievať sa kamarátom sa veru nepatrí! Zvieratká ježka láskavo povzbudili a pozvali ho na čistinku.',
                nextNode: 'finale'
              }
            ]
          },
          finale: {
            chapter: 'Koniec a poučenie ⭐',
            emojis: '🌟🎼🦉',
            isEnd: true,
            segments: [
              { text: 'Keď sa spojila flauta, gitara, klavír aj zvonivý xylofón,', soundAfter: 'xylofon' },
              { text: 'lesom sa niesla tá najkrajšia melódia pod hviezdami! Poučenie: Každý z nás je dôležitý a keď sa navzájom počúvame a povzbudzujeme, dokážeme spolu veľké veci!' }
            ],
            question: 'Páčil sa ti lesný koncert? Povedz „ďalšia rozprávka“ alebo „domov“.'
          }
        }
      },

      // 7. NEDEĽA (odomkne sa 2026-12-06)
      {
        id: 'vecer',
        dayIndex: 6,
        availableFrom: '2026-12-06',
        badge: 'Nedeľa • Poriadok a dobrú noc',
        emoji: '🌙',
        image: 'images/stories/vecer.svg',
        title: 'Tajomstvo čistých zúbkov a sladkých snov',
        subtitle: 'Poučenie: Upratané hračky, teplá sprcha a čisté zúbky prinášajú pokojný spánok.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: '1. kapitola',
            emojis: '⏰🧸🛏️',
            segments: [
              { text: 'Za oknom sa zotmelo a malý večerný budík', soundAfter: 'budik' },
              { text: 'jemne zacengal, že sa blíži čas ísť do postieľky. Na koberci v detskej izbičke však ostali rozhádzané kocky a autíčka.' }
            ],
            question: 'Čo urobí šikovné dieťatko so svojimi hračkami pred spaním? Pekne ich uprace na miesto do poličky, alebo ich nechá rozhádzané na zemi?',
            choices: [
              {
                label: '🧸 Pekne upratať hračky na miesto',
                keywords: ['upratat', 'upracem', 'policka', 'miesto', 'odlozit', 'poriadok', 'prva', 'jedna'],
                reaction: 'Super! Každá hračka má svoj domček a v upratanej izbičke sa hneď lepšie dýcha aj spinká.',
                nextNode: 'kupelna'
              },
              {
                label: '🧱 Nechať hračky rozhádzané',
                keywords: ['nechat', 'rozhadzan', 'zem', 'nechce', 'druha', 'dva'],
                reaction: 'Potme by sa mohol niekto o kocky potknúť! Spoločne sme všetky hračky radšej uložili na poličku.',
                nextNode: 'kupelna'
              }
            ]
          },
          kupelna: {
            chapter: '2. kapitola — V kúpeľni',
            emojis: '🚿🪥✨',
            segments: [
              { text: 'V kúpeľni zašumela príjemná teplá sprcha,', soundAfter: 'sprcha' },
              { text: 'ktorá zmyla celodennú únavu. Na umývadle už čakala mäkká zubná kefka s voňavou pastou.' }
            ],
            question: 'Prečo si musíme každý večer pred spaním vyčistiť zúbky? Aby boli biele, zdravé a bez kazov, alebo si ich vôbec nemusíme čistiť?',
            choices: [
              {
                label: '🪥 Vyčistiť zúbky, aby boli zdravé',
                keywords: ['vycistit', 'cistit', 'zubky', 'zuby', 'zdrave', 'biele', 'kefka', 'pasta', 'prva', 'jedna'],
                reaction: 'Presne tak! Čisté zúbky hore-dolu aj vzadu na stoličkách zostanú silné a zdravé.',
                nextNode: 'dobrunoc'
              },
              {
                label: '🍭 Nečistiť si zúbky',
                keywords: ['necistit', 'netreba', 'bez', 'druha', 'dva'],
                reaction: 'Bez čistenia by sa na zúbkoch usadili bacily! Kefka pekne vyčistila každý jeden zúbok do čistučka.',
                nextNode: 'dobrunoc'
              }
            ]
          },
          dobrunoc: {
            chapter: 'Koniec a poučenie ⭐',
            emojis: '🐱🌙💤',
            isEnd: true,
            segments: [
              { text: 'V mäkkej perinke sa pritúlila pradiaca mačička', soundAfter: 'macka' },
              { text: 'a z diaľky zaznela tichá večerná uspávanka na flaute.', soundAfter: 'flauta' },
              { text: 'Poučenie: Keď si pred spaním upraceme hračky, umyjeme sa a vyčistíme si zúbky, čakajú nás tie najsladšie sny a krásny nový týždeň!' }
            ],
            question: 'Dobrú noc, kamarát! Povedz „ďalšia rozprávka“, ak chceš počuť iný príbeh, alebo „domov“.'
          }
        }
      }
    ],

    // ==================== ENGLISH VERSIONS (ALL 7 STORIES) ====================
    en: [
      {
        id: 'bobik',
        dayIndex: 0,
        badge: 'Monday • Animals & Hygiene',
        emoji: '🐶',
        image: 'images/stories/bobik.svg',
        title: 'Bobík the Lost Puppy',
        subtitle: 'Moral: Wash your hands before meals and ask friends for help.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: 'Chapter 1',
            emojis: '🐶🏡🦋',
            segments: [
              { text: 'Once upon a time, in a cozy cottage near the woods lived a happy puppy named Bobík.', soundAfter: 'pes' },
              { text: 'One morning he chased a colorful butterfly and wandered far from home.' }
            ],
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
            segments: [
              { text: 'High up in an oak tree, a wise owl hooted.', soundAfter: 'sova' },
              { text: 'She said: "You will find the path home if you recognize who just croaked by the pond!"', soundAfter: 'zaba' }
            ],
            question: 'Who lives by the pond and says ribbit? A green frog, or a cat?',
            choices: [
              {
                label: '🐸 A green frog',
                keywords: ['frog', 'toad', 'ribbit', 'green', 'one', 'first'],
                reaction: 'You got it! The little green frog showed Bobík the path home.',
                nextNode: 'pri_dome'
              },
              {
                label: '🐱 A kitty cat',
                keywords: ['cat', 'kitty', 'meow', 'two', 'second'],
                reaction: 'Cats do not jump in cold ponds! It was the friendly green frog who showed Bobík the way.',
                nextNode: 'pri_dome'
              }
            ]
          },
          luka: {
            chapter: 'Chapter 2 — On the Meadow',
            emojis: '🌻🐮🐝',
            segments: [
              { text: 'On the sunny meadow grazed a gentle cow.', soundAfter: 'krava' },
              { text: 'Nearby, a striped little insect buzzed from flower to flower.', soundAfter: 'vcielka' }
            ],
            question: 'Who buzzes among the flowers and makes sweet honey? A busy bee, or an owl?',
            choices: [
              {
                label: '🐝 A busy bee',
                keywords: ['bee', 'buzz', 'honey', 'one', 'first'],
                reaction: 'Correct! The busy bee led Bobík straight back to his garden.',
                nextNode: 'pri_dome'
              },
              {
                label: '🦉 An owl',
                keywords: ['owl', 'hoot', 'two', 'second'],
                reaction: 'Owls sleep during the day! It was the busy bee who led Bobík home.',
                nextNode: 'pri_dome'
              }
            ]
          },
          pri_dome: {
            chapter: 'Chapter 3 — Before Dinner',
            emojis: '🏡🐾🧼',
            segments: [
              { text: 'Bobík reached his front door and rang the doorbell.', soundAfter: 'zvoncek' },
              { text: 'Yummy dinner smelled great, but Bobík’s paws were covered in mud!' }
            ],
            question: 'What must we always do before eating? Wash our hands with warm water and soap, or eat with dirty hands?',
            choices: [
              {
                label: '🧼 Wash with warm water and soap',
                keywords: ['wash', 'soap', 'water', 'clean', 'hands', 'paws', 'one', 'first'],
                reaction: 'Fantastic! Washing our hands before meals keeps us healthy and strong.',
                nextNode: 'koniec'
              },
              {
                label: '🥣 Eat with dirty paws',
                keywords: ['eat', 'dirty', 'mud', 'now', 'two', 'second'],
                reaction: 'Dirty paws could give him a tummy ache! Bobík washed his paws with warm water and soap.',
                nextNode: 'koniec'
              }
            ]
          },
          koniec: {
            chapter: 'The End ⭐',
            emojis: '🐶🥣⭐',
            isEnd: true,
            segments: [
              { text: 'After a warm shower,', soundAfter: 'sprcha' },
              { text: 'Bobík ate dinner and fell asleep to a gentle piano tune.', soundAfter: 'klavir' },
              { text: 'Moral: Kind friends help us find our way, and clean hands keep us healthy!' }
            ],
            question: 'Did you enjoy the story? Say "next story" or "home".'
          }
        }
      },
      {
        id: 'zachranari',
        dayIndex: 1,
        badge: 'Tuesday • Safety & Helping',
        emoji: '🚑',
        image: 'images/stories/zachranari.svg',
        title: 'The Helpful Ambulance & Fire Truck',
        subtitle: 'Moral: Clear the way for rescue heroes and always say thank you.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: 'Chapter 1',
            emojis: '🚑🚒🏙️',
            segments: [
              { text: 'At the rescue station, the red telephone rang loudly!', soundAfter: 'telefon' },
              { text: 'A kitten was stuck high in a tree at the kindergarten, and little Tommy scraped his knee.' }
            ],
            question: 'Which rescue vehicle should go first? The red fire truck, or the white ambulance?',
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
                reaction: 'Awesome! The paramedics jumped into the white ambulance!',
                nextNode: 'cesta_hasici'
              }
            ]
          },
          cesta_hasici: {
            chapter: 'Chapter 2 — On the Road',
            emojis: '🚒🚗🛣️',
            segments: [
              { text: 'The rescue truck turned on its loud siren.', soundAfter: 'hasici' },
              { text: 'Ahead on the road drove a little car.', soundAfter: 'auto' }
            ],
            question: 'What should the car driver do when hearing a siren? Pull over to clear the way, or block the road?',
            choices: [
              {
                label: '🚗 Pull over and clear the way',
                keywords: ['pull', 'clear', 'side', 'way', 'move', 'one', 'first'],
                reaction: 'Spot on! Every car must clear the way so rescue heroes arrive quickly.',
                nextNode: 'zachrana'
              },
              {
                label: '🛑 Block the road',
                keywords: ['block', 'stay', 'middle', 'stop', 'two', 'second'],
                reaction: 'The driver safely pulled over to let the rescuers pass!',
                nextNode: 'zachrana'
              }
            ]
          },
          zachrana: {
            chapter: 'Chapter 3 — At the Kindergarten',
            emojis: '🐱🩹👧',
            segments: [
              { text: 'The firefighters rescued the little kitten, who meowed happily.', soundAfter: 'macka' },
              { text: 'Tommy got a cheerful bandage and all the kids burst into happy laughter.', soundAfter: 'smiech' }
            ],
            question: 'What polite words do we say when someone helps us? Say "Thank you!", or walk away quietly?',
            choices: [
              {
                label: '❤️ Say "Thank you!"',
                keywords: ['thank', 'thanks', 'polite', 'one', 'first'],
                reaction: 'Wonderful! Saying "Thank you!" made the rescue team smile.',
                nextNode: 'koniec'
              },
              {
                label: '😶 Walk away quietly',
                keywords: ['walk', 'quiet', 'nothing', 'two', 'second'],
                reaction: 'Everyone cheered together: "Thank you, rescue heroes!"',
                nextNode: 'koniec'
              }
            ]
          },
          koniec: {
            chapter: 'The End ⭐',
            emojis: '🚑🚒⭐',
            isEnd: true,
            segments: [
              { text: 'A cheerful trumpet fanfare celebrated the brave helpers.', soundAfter: 'trubka' },
              { text: 'Moral: Always make way for emergency vehicles and remember to say thank you!' }
            ],
            question: 'Want to hear another story? Say "next story" or "home".'
          }
        }
      },
      {
        id: 'kvapka',
        dayIndex: 2,
        badge: 'Wednesday • Nature & Weather',
        emoji: '⛈️',
        image: 'images/stories/kvapka.svg',
        title: 'Journey of a Little Raindrop',
        subtitle: 'Moral: Every drop of water is a gift to flowers and animals.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: 'Chapter 1',
            emojis: '☁️💧🌈',
            segments: [
              { text: 'High in a fluffy cloud lived a little raindrop named Pearl, who floated down with the gentle rain.', soundAfter: 'dazd' }
            ],
            question: 'Where should Pearl land? On a thirsty flower in the garden, or in a forest pond?',
            choices: [
              {
                label: '🌷 On a thirsty flower',
                keywords: ['flower', 'garden', 'tulip', 'plant', 'one', 'first'],
                reaction: 'Lovely! Pearl landed gently on the petals of a thirsty tulip.',
                nextNode: 'zahradka'
              },
              {
                label: '🐸 In a forest pond',
                keywords: ['pond', 'water', 'forest', 'frog', 'two', 'second'],
                reaction: 'Splash! Pearl landed in the clear forest pond.',
                nextNode: 'jazierko'
              }
            ]
          },
          zahradka: {
            chapter: 'Chapter 2 — In the Garden',
            emojis: '🌷🌞🐝',
            segments: [
              { text: 'The flower stood tall again, and a happy bee buzzed right over!', soundAfter: 'vcielka' }
            ],
            question: 'What do plants need to grow? Water and warm sunshine, or candy?',
            choices: [
              {
                label: '💧🌞 Water and sunshine',
                keywords: ['water', 'sun', 'sunshine', 'rain', 'one', 'first'],
                reaction: 'Exactly right! Plants drink rain through their roots and grow toward the sun.',
                nextNode: 'duha'
              },
              {
                label: '🍬 Candy and chocolate',
                keywords: ['candy', 'chocolate', 'sweets', 'two', 'second'],
                reaction: 'Flowers drink pure rainwater and love warm sunshine!',
                nextNode: 'duha'
              }
            ]
          },
          jazierko: {
            chapter: 'Chapter 2 — By the Pond',
            emojis: '🐸🌊🌿',
            segments: [
              { text: 'By the pond sat a little green frog', soundAfter: 'zaba' },
              { text: 'who hopped onto a lily pad and sang in the rain!' }
            ],
            question: 'What do we wear when going out in the rain? A raincoat, boots, and umbrella, or a swimsuit?',
            choices: [
              {
                label: '☂️ Raincoat, boots, and umbrella',
                keywords: ['raincoat', 'boots', 'umbrella', 'coat', 'one', 'first'],
                reaction: 'Great job! Boots and an umbrella keep us warm and dry.',
                nextNode: 'duha'
              },
              {
                label: '🩱 A summer swimsuit',
                keywords: ['swimsuit', 'shorts', 'two', 'second'],
                reaction: 'We wear a cozy raincoat, boots, and carry an umbrella!',
                nextNode: 'duha'
              }
            ]
          },
          duha: {
            chapter: 'The End ⭐',
            emojis: '🌈☀️🎼',
            isEnd: true,
            segments: [
              { text: 'The sun came out and a bright rainbow sparkled like a xylophone melody!', soundAfter: 'xylofon' },
              { text: 'Moral: Water gives life to nature, so we always cherish every drop!' }
            ],
            question: 'Did you enjoy Pearl’s adventure? Say "next story" or "home".'
          }
        }
      },
      {
        id: 'farma',
        dayIndex: 3,
        availableFrom: '2026-12-03',
        badge: 'Thursday • Barnyard Friendship',
        emoji: '🐔',
        image: 'images/stories/farma.svg',
        title: 'The Lost Egg in the Barnyard',
        subtitle: 'Moral: Good friends always help each other with kindness.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: 'Chapter 1',
            emojis: '🐓🐔🥚',
            segments: [
              { text: 'Early in the morning, the proud rooster crowed on the fence.', soundAfter: 'kohut' },
              { text: 'Little white hen', soundAfter: 'sliepocka' },
              { text: 'noticed her white egg had rolled out of the straw nest!' }
            ],
            question: 'Who should the hen ask first? The brown horse by the fence, or the fluffy sheep on the grass?',
            choices: [
              {
                label: '🐴 The brown horse',
                keywords: ['horse', 'pony', 'fence', 'brown', 'one', 'first'],
                reaction: 'Great! The hen trotted over to the wooden fence.',
                nextNode: 'ohrada'
              },
              {
                label: '🐑 The fluffy sheep',
                keywords: ['sheep', 'lamb', 'fluffy', 'grass', 'two', 'second'],
                reaction: 'Good idea! The hen hurried over to the fluffy sheep.',
                nextNode: 'ohrada'
              }
            ]
          },
          ohrada: {
            chapter: 'Chapter 2 — Helping Together',
            emojis: '🐴🐮🌾',
            segments: [
              { text: 'The friendly horse neighed', soundAfter: 'konik' },
              { text: 'and pointed toward the hayloft where the gentle cow was resting.', soundAfter: 'krava' }
            ],
            question: 'How do we politely ask for help? Say "Please, could you help us?", or shout angrily?',
            choices: [
              {
                label: '💛 Politely say "Please"',
                keywords: ['please', 'polite', 'kind', 'help', 'one', 'first'],
                reaction: 'Exactly! Saying "please" makes everyone happy to help.',
                nextNode: 'sennik'
              },
              {
                label: '😠 Shout angrily',
                keywords: ['shout', 'yell', 'angry', 'two', 'second'],
                reaction: 'Kind words work best! The hen asked politely with a smile.',
                nextNode: 'sennik'
              }
            ]
          },
          sennik: {
            chapter: 'The End ⭐',
            emojis: '🐔🐣💛',
            isEnd: true,
            segments: [
              { text: 'In the soft hay lay the egg safe and sound! The happy hen clucked', soundAfter: 'sliepocka' },
              { text: 'and the whole yard shared joyful laughter.', soundAfter: 'smiech' },
              { text: 'Moral: True friends help each other, and polite words open every heart!' }
            ],
            question: 'Did you like the barnyard story? Say "next story" or "home".'
          }
        }
      },
      {
        id: 'kapitan',
        dayIndex: 4,
        availableFrom: '2026-12-04',
        badge: 'Friday • Patience & Safe Travel',
        emoji: '🚢',
        image: 'images/stories/kapitan.svg',
        title: 'The Little Sailor & the Singing Lighthouse',
        subtitle: 'Moral: Patience and careful listening guide us safely.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: 'Chapter 1',
            emojis: '🚂🚢⚓',
            segments: [
              { text: 'Little sailor Jacob arrived at the harbor by morning train.', soundAfter: 'vlak' },
              { text: 'At the dock waited a big red ship', soundAfter: 'lod' },
              { text: 'ready to carry gifts to the island.' }
            ],
            question: 'What must Jacob wear on the boat for safety? A life jacket, or a heavy winter coat?',
            choices: [
              {
                label: '🦺 A safety life jacket',
                keywords: ['life', 'jacket', 'vest', 'safe', 'one', 'first'],
                reaction: 'Well done! We always wear a life jacket on a boat.',
                nextNode: 'plavba'
              },
              {
                label: '🧥 A heavy winter coat',
                keywords: ['coat', 'heavy', 'winter', 'two', 'second'],
                reaction: 'Jacob fastened his bright orange life jacket for safety!',
                nextNode: 'plavba'
              }
            ]
          },
          plavba: {
            chapter: 'Chapter 2 — Fog on the Sea',
            emojis: '🌫️✈️🔔',
            segments: [
              { text: 'High above the clouds flew an airplane,', soundAfter: 'lietadlo' },
              { text: 'while thick fog covered the sea. From the island rang the lighthouse bell!', soundAfter: 'zvoncek' }
            ],
            question: 'How will Jacob find the harbor in the fog? Listen patiently to the lighthouse bell, or spin the wheel wildly?',
            choices: [
              {
                label: '👂 Listen patiently to the bell',
                keywords: ['listen', 'bell', 'patient', 'ears', 'one', 'first'],
                reaction: 'Smart choice! Jacob listened carefully and steered gently toward the bell.',
                nextNode: 'pristav'
              },
              {
                label: '🌀 Spin the wheel wildly',
                keywords: ['spin', 'wild', 'fast', 'two', 'second'],
                reaction: 'Jacob stayed calm and followed the ringing lighthouse bell!',
                nextNode: 'pristav'
              }
            ]
          },
          pristav: {
            chapter: 'The End ⭐',
            emojis: '🚢🏝️🎁',
            isEnd: true,
            segments: [
              { text: 'The fog lifted and the ship', soundAfter: 'lod' },
              { text: 'docked safely to the sound of happy laughter!', soundAfter: 'smiech' },
              { text: 'Moral: Patience and attentive listening help us overcome every obstacle!' }
            ],
            question: 'Did you enjoy the sea voyage? Say "next story" or "home".'
          }
        }
      },
      {
        id: 'koncert',
        dayIndex: 5,
        availableFrom: '2026-12-05',
        badge: 'Saturday • Music & Teamwork',
        emoji: '🎸',
        image: 'images/stories/koncert.svg',
        title: 'The Starlight Forest Concert',
        subtitle: 'Moral: When we listen to each other, we create harmony together.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: 'Chapter 1',
            emojis: '🦉🥁🎸',
            segments: [
              { text: 'Under the twinkling stars, the wise owl', soundAfter: 'sova' },
              { text: 'invited forest friends to play music. Bear brought a drum', soundAfter: 'bubon' },
              { text: 'and squirrel brought an acoustic guitar.', soundAfter: 'gitara' }
            ],
            question: 'At first everyone played too loudly at once! What should they do to make sweet music? Listen to each other and play in rhythm, or shout louder?',
            choices: [
              {
                label: '🎶 Listen and play together in rhythm',
                keywords: ['listen', 'together', 'rhythm', 'team', 'one', 'first'],
                reaction: 'Wonderful! They listened to one another and found a gentle rhythm.',
                nextNode: 'melodia'
              },
              {
                label: '📢 Play even louder',
                keywords: ['louder', 'shout', 'noise', 'two', 'second'],
                reaction: 'Listening is the secret of music! They smiled and played together gently.',
                nextNode: 'melodia'
              }
            ]
          },
          melodia: {
            chapter: 'Chapter 2 — The Shy Hedgehog',
            emojis: '🦔🪈🎹',
            segments: [
              { text: 'Behind a bush sat a shy hedgehog holding a wooden flute,', soundAfter: 'flauta' },
              { text: 'wishing to join the grand piano.', soundAfter: 'klavir' }
            ],
            question: 'How should the animals treat the shy hedgehog? Encourage him kindly to join in, or tease him?',
            choices: [
              {
                label: '💛 Kindly encourage him to join',
                keywords: ['encourage', 'kind', 'join', 'welcome', 'one', 'first'],
                reaction: 'How kind! Everyone welcomed the little hedgehog onto the clearing.',
                nextNode: 'finale'
              },
              {
                label: '🙈 Tease him',
                keywords: ['tease', 'laugh', 'away', 'two', 'second'],
                reaction: 'Friends always encourage each other! They invited him warmly to play.',
                nextNode: 'finale'
              }
            ]
          },
          finale: {
            chapter: 'The End ⭐',
            emojis: '🌟🎼🦉',
            isEnd: true,
            segments: [
              { text: 'Flute, guitar, piano, and sparkling xylophone', soundAfter: 'xylofon' },
              { text: 'filled the night with magic! Moral: Everyone matters, and teamwork creates beauty!' }
            ],
            question: 'Did you enjoy the forest concert? Say "next story" or "home".'
          }
        }
      },
      {
        id: 'vecer',
        dayIndex: 6,
        availableFrom: '2026-12-06',
        badge: 'Sunday • Bedtime & Tidiness',
        emoji: '🌙',
        image: 'images/stories/vecer.svg',
        title: 'Clean Teeth & Sweet Dreams',
        subtitle: 'Moral: Tidying toys, washing up, and brushing teeth bring peaceful sleep.',
        startNode: 'uvod',
        nodes: {
          uvod: {
            chapter: 'Chapter 1',
            emojis: '⏰🧸🛏️',
            segments: [
              { text: 'Night fell outside and the little evening clock chimed softly.', soundAfter: 'budik' },
              { text: 'Blocks and toy cars were still scattered across the bedroom rug.' }
            ],
            question: 'What should we do with our toys before bedtime? Put them neatly away on the shelf, or leave them on the floor?',
            choices: [
              {
                label: '🧸 Put toys neatly away',
                keywords: ['put', 'tidy', 'clean', 'shelf', 'away', 'one', 'first'],
                reaction: 'Awesome! Every toy rests happily in its cozy spot.',
                nextNode: 'kupelna'
              },
              {
                label: '🧱 Leave them on the floor',
                keywords: ['leave', 'floor', 'messy', 'two', 'second'],
                reaction: 'Someone could trip in the dark! All toys were tucked neatly onto the shelf.',
                nextNode: 'kupelna'
              }
            ]
          },
          kupelna: {
            chapter: 'Chapter 2 — In the Bathroom',
            emojis: '🚿🪥✨',
            segments: [
              { text: 'In the bathroom ran a warm, soothing shower,', soundAfter: 'sprcha' },
              { text: 'and a soft toothbrush with minty paste waited by the sink.' }
            ],
            question: 'Why do we brush our teeth every night before sleep? To keep them clean, strong, and healthy, or skip brushing?',
            choices: [
              {
                label: '🪥 Brush teeth so they stay healthy',
                keywords: ['brush', 'clean', 'healthy', 'teeth', 'one', 'first'],
                reaction: 'Spot on! Clean sparkling teeth stay strong and healthy.',
                nextNode: 'dobrunoc'
              },
              {
                label: '🍭 Skip brushing',
                keywords: ['skip', 'no', 'never', 'two', 'second'],
                reaction: 'Every tooth was brushed sparkling clean before bedtime!',
                nextNode: 'dobrunoc'
              }
            ]
          },
          dobrunoc: {
            chapter: 'The End ⭐',
            emojis: '🐱🌙💤',
            isEnd: true,
            segments: [
              { text: 'A cozy kitty purred softly on the pillow', soundAfter: 'macka' },
              { text: 'while a gentle flute lullaby drifted through the room.', soundAfter: 'flauta' },
              { text: 'Moral: A tidy room, warm shower, and clean teeth bring the sweetest dreams!' }
            ],
            question: 'Good night, friend! Say "next story" or "home".'
          }
        }
      }
    ]
  };

  function getStories(lang = 'sk') {
    return STORIES[lang] || STORIES.sk;
  }

  /**
   * Pomocné funkcie pre prácu s lokálnym dátumom (polnoc).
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

  // Pondelok 30. 11. 2026 = referenčný začiatok 7-dňového cyklu (20787 dní od 1970-01-01 UTC)
  const LAUNCH_MONDAY_UTC_DAYS = Math.floor(Date.UTC(2026, 10, 30) / 86400000);

  /**
   * Overí, či je daná rozprávka k dnešnému dátumu už odomknutá.
   */
  function isStoryUnlocked(story, now = new Date()) {
    if (!story) return false;
    if (!story.availableFrom) return true;
    return toDateKey(now) >= story.availableFrom;
  }

  /**
   * Vráti deterministický index rozprávky pre konkrétny kalendárny deň.
   * Pre dátumy pred 30. 11. 2026 rotuje len úvodné 3 rozprávky, aby sa nové príbehy
   * (Štvrtok – Nedeľa) nezobrazili v Archíve skôr, než nastane ich premiérový deň!
   */
  function getStoryIndexForDate(date = new Date(), lang = 'sk') {
    const list = getStories(lang);
    if (!list.length) return 0;
    const d = toLocalMidnight(date);
    const utcDayNum = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    if (utcDayNum < LAUNCH_MONDAY_UTC_DAYS) {
      const baseCount = Math.min(3, list.length);
      return ((utcDayNum % baseCount) + baseCount) % baseCount;
    }
    const diff = utcDayNum - LAUNCH_MONDAY_UTC_DAYS;
    return ((diff % list.length) + list.length) % list.length;
  }

  function getStoryOfTheDayIndex(lang = 'sk', now = new Date()) {
    return getStoryIndexForDate(now, lang);
  }

  function getStoryForDate(date = new Date(), lang = 'sk') {
    const list = getStories(lang);
    if (!list.length) return null;
    return list[getStoryIndexForDate(date, lang)];
  }

  /**
   * Vráti 7 dní aktuálneho týždňa (Pondelok – Nedeľa) s priradenou rozprávkou a stavom.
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
   * Vráti archív rozprávok z predošlých dní (iba odomknuté dni pred dneškom).
   */
  function getPastStoriesArchive(lang = 'sk', daysBack = 10, now = new Date()) {
    const today = toLocalMidnight(now);
    const locale = lang === 'en' ? 'en-GB' : 'sk-SK';
    const items = [];
    for (let i = 1; i <= daysBack; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const story = getStoryForDate(d, lang);
      if (!story || !isStoryUnlocked(story, now)) continue;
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

  // Prepojenie s centrálnym RagEngine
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

  window.Pocuvajko.StoriesData = {
    STORIES,
    KNOWLEDGE_BASE,
    getStories,
    getStoryOfTheDayIndex,
    getStoryForDate,
    isStoryUnlocked,
    getCurrentWeekCalendar,
    getPastStoriesArchive,
    toDateKey,
    queryKnowledgeBase,
    matchStoryChoice
  };
})();
