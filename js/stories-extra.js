/**
 * Počúvajko — Doplnkové denné rozprávky (3. a 4. týždeň: 14. 12. – 27. 12. 2026)
 * Dvojjazyčné (SK + EN) s poučením a zvukmi pred vetami.
 */
(() => {
  const api = window.Pocuvajko && window.Pocuvajko.StoriesData;
  if (!api || !api.STORIES) return;

  function makeStory(c, lang) {
    const choice = (x, nextNode) => ({ label: x[0], keywords: x[1], reaction: x[2], nextNode });
    const chapters = lang === 'en'
      ? ['Chapter 1', 'Chapter 2 — A wise choice', 'The End ⭐']
      : ['1. kapitola', '2. kapitola — Múdre rozhodnutie', 'Koniec a poučenie ⭐'];
    return {
      id: c.id,
      dayIndex: c.day,
      availableFrom: c.date,
      badge: c.badge,
      emoji: c.emoji,
      image: c.image,
      title: c.title,
      subtitle: c.subtitle,
      startNode: 'uvod',
      nodes: {
        uvod: {
          chapter: chapters[0],
          emojis: c.emoji,
          segments: [
            { soundBefore: c.sounds[0], text: c.texts[0] },
            { text: c.texts[1] }
          ],
          question: c.questions[0],
          choices: c.choices[0].map((x) => choice(x, 'skuska'))
        },
        skuska: {
          chapter: chapters[1],
          emojis: c.emoji,
          segments: [
            { soundBefore: c.sounds[1], text: c.texts[2] },
            { text: c.texts[3] }
          ],
          question: c.questions[1],
          choices: c.choices[1].map((x) => choice(x, 'zaver'))
        },
        zaver: {
          chapter: chapters[2],
          emojis: c.emoji,
          isEnd: true,
          segments: [
            { soundBefore: c.sounds[2], text: c.texts[4] }
          ],
          question: c.endQuestion
        }
      }
    };
  }

  const SK = [
    {
      id: 'liska_tiche_uska',
      day: 0,
      date: '2026-12-14',
      badge: 'Pondelok • Sluch a pokoj',
      emoji: '🦊👂',
      image: 'images/stories/bobik.svg',
      title: 'Líška Lili a unavené ušká',
      subtitle: 'Poučenie: Príliš hlasný zvuk stíšime a chránime si ušká.',
      sounds: ['vietor', 'bubon', 'flauta'],
      texts: [
        'Jedného slnečného rána sedela malá líštička Lili na okraji lesa a spokojne počúvala, ako vetrík šumí v lístí.',
        'Zrazu sa z neďalekej lúky začal ozývať obrovský hluk z lesného koncertu, ktorý bol na jej citlivé ušká až príliš silný.',
        'Veľký bubon dunel tak hlasno, že si Lili musela schovať ňufáčik do labiek a poprosiť kamaráta ježka o radu.',
        'Múdry ježko ju s úsmevom odviedol do tichšieho kútika pod starý dub, kde sa ušká hneď cítili oveľa lepšie.',
        'O chvíľu sa z lúky ozvala nežná flauta a všetci kamaráti si uvedomili, že jemná hudba je pre ušká najkrajšia. Poučenie: Keď je zvuk nepríjemne hlasný, odstúpime ďalej a povieme to dospelému!'
      ],
      questions: [
        'Čo má líštička Lili urobiť, keď jej príliš hlasný zvuk robí zle na ušká? Odísť o kúsok ďalej, alebo zostať pri dunivom bubne?',
        'V čom si unavené ušká najlepšie oddýchnu? V príjemnom tichu pod stromom, alebo pri ešte väčšom hluku?'
      ],
      choices: [
        [
          ['🔉 Odísť o kúsok ďalej', ['odist', 'dalej', 'prva', 'jedna'], 'Správne! Lili sa múdro vzdialila, aby si chránila svoj vzácny sluch.'],
          ['🥁 Zostať pri bubne', ['zostat', 'bubon', 'druha', 'dva'], 'Joj, pri takom dunení by ju ušká ešte viac boleli! Lili radšej odstúpila kúsok ďalej.']
        ],
        [
          ['🤫 V príjemnom tichu', ['ticho', 'oddych', 'pokoj', 'prva', 'jedna'], 'Výborne! Naše ušká majú rady pokoj, ticho a jemnú hudbu.'],
          ['📢 Pri väčšom hluku', ['hluk', 'buchat', 'hlasno', 'druha', 'dva'], 'Väčší hluk by im nepomohol. Kamaráti radšej hudbu pekne stíšili.']
        ]
      ],
      endQuestion: 'Páčila sa ti rozprávka o líštičke Lili? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'srncek_snehova_stopa',
      day: 1,
      date: '2026-12-15',
      badge: 'Utorok • Pomoc zvieratám',
      emoji: '🦌🐦',
      image: 'images/stories/organ_zima.svg',
      title: 'Srnček a stopa v snehu',
      subtitle: 'Poučenie: Zranenému alebo premrznutému zvieratku vždy privoláme dospelého.',
      sounds: ['vietor', 'kukulienka', 'potok'],
      texts: [
        'Na mrazivej zimnej prechádzke si malý Samko všimol v čerstvom snehu drobné stopy a tiché šušťanie vetra.',
        'Stopy ho zaviedli až k zasneženému kríku, odkiaľ sa ozývalo slabé pískanie premrznutého vtáčika.',
        'Pod vetvičkou sa krčil malý operený kamarát, ktorý mal unavené krídelko a nevládal odletieť vysoko na strom.',
        'Samko si hneď spomenul na slová pani učiteľky, že zranené zvieratko nikdy nechytáme sami, ale rýchlo zavoláme dospelého.',
        'Pri potôčiku stretli dobrého pána lesníka, ktorý vtáčika opatrne zohrial a odniesol ho do záchrannej stanice. Poučenie: Keď vidíme zvieratko v núdzi, vždy privoláme dospelého!'
      ],
      questions: [
        'Ako má Samko kráčať po šmykľavom zasneženom chodníku? Opatrne a pomaličky, alebo bez rozmyslu utekať?',
        'Čo urobí Samko pri premrznutom vtáčikovi? Zavolá na pomoc dospelého, alebo ho skúsi sám preniesť?'
      ],
      choices: [
        [
          ['👣 Kráčať opatrne', ['opatrne', 'pomaly', 'prva', 'jedna'], 'Správne! Na snehu a ľade kráčame vždy opatrne, aby sme nespadli.'],
          ['🏃 Rýchlo utekať', ['utekat', 'rychlo', 'druha', 'dva'], 'Pozor, na snehu sa ľahko pošmykne! Samko radšej pekne spomalil.']
        ],
        [
          ['🧑 Zavolať dospelého', ['dospely', 'pomoc', 'lesnik', 'prva', 'jedna'], 'Výborne! Dospelý presne vie, ako zvieratku bezpečne pomôcť.'],
          ['👐 Preniesť ho sám', ['sam', 'preniest', 'druha', 'dva'], 'Vtáčik môže byť zľaknutý alebo zranený. Samko múdro zavolal pána lesníka.']
        ]
      ],
      endQuestion: 'Páčila sa ti rozprávka o stope v snehu? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'svetluska_reflexka',
      day: 2,
      date: '2026-12-16',
      badge: 'Streda • Bezpečná cesta',
      emoji: '🚲✨',
      image: 'images/stories/bicykel_prilba.svg',
      title: 'Svetluška Reflexka',
      subtitle: 'Poučenie: V šere nosíme reflexný pásik a cez cestu ideme s dospelým.',
      sounds: ['bicykel', 'auto', 'zvoncek'],
      texts: [
        'Keď sa v zime začalo skoro stmievať, malá Ela sa vybrala z materskej školy domov v tmavej teplej bundičke.',
        'Jej veselá kamarátka svetluška Reflexka jej pripomenula, že v šere nás vodiči uvidia oveľa skôr, keď máme na bunde niečo žiarivé.',
        'Pri priechode pre chodcov prešlo veľké auto a Ela pekne zastala na okraji chodníka, aby pozorne počúvala.',
        'Chytila maminku pevne za ruku a spoločne sa rozhliadli vľavo aj vpravo, kým bola cesta úplne voľná.',
        'Keď bezpečne prešli na druhú stranu, veselo zacengal zvonček na bránke ich teplého domčeka. Poučenie: Reflexný pásik, ruka dospelého a pozorné ušká nás na ceste vždy ochránia!'
      ],
      questions: [
        'Čo si má Ela pripnúť na bundičku v šere a tme? Žiarivý reflexný pásik, alebo vyraziť bez neho?',
        'Ako má Ela prejsť cez priechod pre chodcov? Bezpečne za ruku s dospelým, alebo sama bez zastavenia?'
      ],
      choices: [
        [
          ['✨ Reflexný pásik', ['reflexny', 'pasik', 'prva', 'jedna'], 'Správne! Reflexný pásik krásne zasvieti vo svetle áut a vodiči nás uvidia už z diaľky.'],
          ['🌑 Bez reflexného pásika', ['nic', 'bez', 'druha', 'dva'], 'V tmavej bunde by bolo Elu zle vidieť! Radšej si rýchlo pripla veselý reflexný pásik.']
        ],
        [
          ['🤝 S dospelým za ruku', ['dospely', 'ruka', 'mama', 'prva', 'jedna'], 'Výborne! Pri ceste vždy najprv zastaneme, počúvame a ideme s dospelým.'],
          ['🏃 Sama bez zastavenia', ['sama', 'utekat', 'druha', 'dva'], 'To by bolo veľmi nebezpečné! Ela trpezlivo počkala na maminku.']
        ]
      ],
      endQuestion: 'Páčila sa ti rozprávka o svetluške Reflexke? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'levik_dych',
      day: 3,
      date: '2026-12-17',
      badge: 'Štvrtok • Emócie a pokoj',
      emoji: '🦁💨',
      image: 'images/stories/safari_slon.svg',
      title: 'Levík Leo a odvážny nádych',
      subtitle: 'Poučenie: Hnev môžeme cítiť, ale upokojíme ho dychom a láskavými slovami.',
      sounds: ['lev', 'vietor', 'smiech'],
      texts: [
        'Malý levík Leo staval celé dopoludnie vysokú vežu z farebných kociek, no hravá opička do nej nechtiac buchla a celá spadla.',
        'V brušku mu zrazu vzbĺkol veľký hnev a Leo mal chuť nahlas zarevať na celú herničku.',
        'Vtom mu šumenie vetra pripomenulo kúzelný trik: na chvíľku sa zastaviť a trikrát sa zhlboka nadýchnuť.',
        'Leo sa pokojne nadýchol, vydýchol a peknými slovami opičke povedal, že ho mrzí, keď veža spadla.',
        'Opička sa hneď ospravedlnila a spolu postavili ešte vyššiu vežu plnú radostného smiechu. Poučenie: Hnev smieme cítiť, ale nikdy nikomu neubližujeme — pomôže hlboký nádych a slová!'
      ],
      questions: [
        'Čo má levík Leo urobiť, keď sa veľmi nahnevá? Zhlboka sa nadýchnuť, alebo do opičky strčiť?',
        'Ako má Leo povedať kamarátke, čo ho mrzí? Pokojnými slovami, alebo hlasným krikom?'
      ],
      choices: [
        [
          ['💨 Zhlboka sa nadýchnuť', ['nadych', 'dychat', 'prva', 'jedna'], 'Skvelé! Tri pomalé nádychy dokážu upokojiť každé rozhnevané srdiečko.'],
          ['🫷 Do opičky strčiť', ['strcit', 'udriet', 'druha', 'dva'], 'Ubližovanie kamarátovi nikdy nepomôže. Leo sa radšej zhlboka nadýchol.']
        ],
        [
          ['🗣️ Pokojnými slovami', ['pokojne', 'povedat', 'slova', 'prva', 'jedna'], 'Presne tak! Keď povieme pokojne, čo cítime, kamaráti nám hneď rozumejú.'],
          ['📣 Hlasným krikom', ['kricat', 'rev', 'krik', 'druha', 'dva'], 'Krik by opičku iba vystrašil. Leo radšej použil láskavé slová.']
        ]
      ],
      endQuestion: 'Páčila sa ti rozprávka o levíkovi Leovi? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'kvapka_setri',
      day: 4,
      date: '2026-12-18',
      badge: 'Piatok • Šetríme vodu',
      emoji: '💧🌱',
      image: 'images/stories/kvapka.svg',
      title: 'Kvapka Dorotka',
      subtitle: 'Poučenie: Čistá voda je vzácny poklad, preto ňou nikdy neplytváme.',
      sounds: ['potok', 'sprcha', 'dazd'],
      texts: [
        'Veselá vodná kvapka Dorotka putovala z čistého lesného potôčika dlhou cestou až do kúpeľne malého Miška.',
        'Keď si Miško večer čistil zúbky, všimla si, že z kohútika zbytočne tečie veľa čistej vody rovno do odtoku.',
        'Miško sa zamyslel, s úsmevom kohútik počas čistenia zavrel a ušetril tak desiatky malých kvapôčok.',
        'Dorotka mu zaďakovala, pretože čistú vodu potrebujú všetci ľudia, smädné zvieratká aj voňavé kvietky.',
        'Večer spadol jemný dáždik a napojil celú záhradku. Poučenie: Vodu vždy šetríme a používame jej iba toľko, koľko naozaj potrebujeme!'
      ],
      questions: [
        'Čo urobí Miško s kohútikom, kým si kefkou čistí zúbky? Pekne ho zavrie, alebo nechá vodu tiecť?',
        'Ako sa máme sprchovať v kúpeľni? Primerane dlho, alebo nechať teplú vodu tiecť nazmar?'
      ],
      choices: [
        [
          ['🚰 Pekne ho zavrieť', ['zavriet', 'kohutik', 'prva', 'jedna'], 'Výborne! Takto ani jedna vzácna kvapôčka vody nevyjde nazmar.'],
          ['💦 Nechať vodu tiecť', ['tiect', 'nechat', 'druha', 'dva'], 'Voda je veľmi vzácna pre celú prírodu. Miško kohútik šikovne zastavil.']
        ],
        [
          ['⏱️ Primerane dlho', ['kratko', 'primerane', 'prva', 'jedna'], 'Správne! Po umytí mydielkom sprchu pekne zatvoríme.'],
          ['🚿 Plytvať vodou', ['dlho', 'plytvat', 'druha', 'dva'], 'Čistou vodou neplytváme, aby jej bolo dosť pre všetkých kamarátov.']
        ]
      ],
      endQuestion: 'Páčila sa ti rozprávka o kvapke Dorotke? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'sovicka_tajomstvo',
      day: 5,
      date: '2026-12-19',
      badge: 'Sobota • Dôvera a bezpečie',
      emoji: '🦉💛',
      image: 'images/stories/vecer.svg',
      title: 'Sovička a ťažké tajomstvo',
      subtitle: 'Poučenie: Ak nás niečo trápi alebo straší, vždy to povieme dôveryhodnému dospelému.',
      sounds: ['sova', 'dvere', 'flauta'],
      texts: [
        'V jeden podvečer sedela malá sovička Sofia na konári a zahúkala oveľa smutnejšie ako inokedy.',
        'V hlávke jej totiž ležalo nepríjemné tajomstvo, ktoré jej robilo na srdiečku ťažobu a strach.',
        'O chvíľu sa otvorili dvere domčeka v strome, kde na ňu s otvorenou náručou čakala láskavá mama sova.',
        'Sofia nabrala odvahu, všetko mame úprimne povedala a mama ju trpezlivo vypočula aj objala.',
        'Potom z diaľky zaznela pokojná melódia flauty a Sofii sa na dušičke krásne uľavilo. Poučenie: Strašidelné tajomstvo si nikdy nemusíme nechávať pre seba!'
      ],
      questions: [
        'Čo má sovička Sofia urobiť, keď ju trápi strach? Povedať to dôveryhodnému dospelému, alebo ostať sama a mlčať?',
        'Ako má dospelý zareagovať, keď sa mu dieťa zdôverí? Pozorne počúvať a pomôcť, alebo sa mu vysmiať?'
      ],
      choices: [
        [
          ['🧑 Povedať to dospelému', ['dospely', 'povedat', 'mama', 'prva', 'jedna'], 'Správne! O strachu a trápení môžeme vždy povedať mame, ockovi alebo učiteľke.'],
          ['🙊 Mlčať a byť sama', ['mlcat', 'sama', 'druha', 'dva'], 'Sovička na svoje trápenie nemusí byť sama! S odvahou zavolala maminku.']
        ],
        [
          ['👂 Počúvať a pomôcť', ['pocuvat', 'pomoct', 'prva', 'jedna'], 'Presne tak! Dobrý dospelý dieťa vždy vypočuje a pomôže mu nájsť riešenie.'],
          ['😂 Vysmiať sa', ['vysmiat', 'druha', 'dva'], 'Vysmievanie nikdy nepomáha. Mama sova svoju Sofiu láskavo vypočula.']
        ]
      ],
      endQuestion: 'Páčila sa ti rozprávka o sovičke Sofii? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'vlocka_spolupraca',
      day: 6,
      date: '2026-12-20',
      badge: 'Nedeľa • Spolupráca',
      emoji: '❄️🐻',
      image: 'images/stories/organ_zima.svg',
      title: 'Vločka, ktorá spojila les',
      subtitle: 'Poučenie: Veľké úlohy zvládneme ľahko, keď si navzájom pomáhame.',
      sounds: ['vietor', 'macko', 'potlesk'],
      texts: [
        'V noci fúkal silný zimný vietor a na lesnú cestičku navial hlbokú snehovú prikrývku.',
        'Malý zajačik chcel prejsť ku kamarátom na čaj, lenže sám nevládal toľko snehu odhrnúť.',
        'Vtom prišiel silný medveď s lopatou a ďalšie zvieratká priniesli metličky, aby spravili cestičku spoločne.',
        'Každý kamarát priložil labku k dielu tak, ako vedel, a sneh z chodníčka zmizol raz-dva.',
        'Keď bola cestička hotová, celý les radostne zatlieskal. Poučenie: Keď spolupracujeme, aj tá najťažšia úloha je hneď ľahká a veselá!'
      ],
      questions: [
        'Čo má zajačik urobiť, keď sám nevládze odhrnúť sneh? Požiadať kamarátov o pomoc, alebo sa smutne vzdať?',
        'Ako zvieratká rýchlo urobia cestičku? Rozdelia si prácu spolu, alebo sa budú hádať?'
      ],
      choices: [
        [
          ['🤝 Požiadať o pomoc', ['pomoc', 'poziadat', 'prva', 'jedna'], 'Správne! Poprosiť priateľov o pomoc je veľmi múdre a odvážne.'],
          ['😔 Smutne sa vzdať', ['vzdat', 'smutne', 'druha', 'dva'], 'Zajačik na to nemusí byť sám! Radšej veselo zavolal kamarátov.']
        ],
        [
          ['🧹 Rozdeliť si prácu', ['rozdelit', 'spolu', 'prva', 'jedna'], 'Výborne! Keď každý urobí kúsok, dielo sa krásne podarí.'],
          ['💢 Hádať sa', ['hadat', 'druha', 'dva'], 'Hádka žiadny sneh neodhrnie. Zvieratká si prácu s úsmevom rozdelili.']
        ]
      ],
      endQuestion: 'Páčila sa ti nedeľná rozprávka? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'telefon_na_112',
      day: 0,
      date: '2026-12-21',
      badge: 'Pondelok • Tiesňová pomoc',
      emoji: '📞🚑',
      image: 'images/stories/zachranari.svg',
      title: 'Telefónik a dôležité číslo',
      subtitle: 'Poučenie: Tiesňové číslo 112 voláme iba pri skutočnom nebezpečenstve.',
      sounds: ['telefon', 'sanitka', 'hasici'],
      texts: [
        'Jedného popoludnia sa Miško hral pri stole, kde zazvonil červený telefón, a starký mu porozprával o najdôležitejšom čísle na pomoc.',
        'Vysvetlil mu, že číslo sto dvanásť je určené iba vtedy, keď niekto potrebuje skutočnú a rýchlu záchranu.',
        'O pár dní neskôr sa za plotom zrazu začalo silno dymiť a dospelý musel rýchlo privolať záchranárov.',
        'Miško si spomenul na starkého slová a pomáhal pokojne a pravdivo povedať, čo presne sa stalo a kde bývajú.',
        'Záchranári s húkajúcou sirénou dorazili včas a všetkým poďakovali za rozvážne konanie. Poučenie: Na číslo sto dvanásť voláme iba v nebezpečenstve a hovoríme pravdu!'
      ],
      questions: [
        'Kedy smieme volať na tiesňové číslo sto dvanásť? Iba v skutočnom nebezpečenstve, alebo zo žartu?',
        'Ako máme hovoriť s operátorom na linke pomoci? Pokojne povedať čo a kde sa stalo, alebo rýchlo zložiť telefón?'
      ],
      choices: [
        [
          ['🆘 Iba v nebezpečenstve', ['nebezpecenstvo', 'pomoc', 'prva', 'jedna'], 'Správne! Linka sto dvanásť musí byť vždy voľná pre tých, ktorí potrebujú záchranu.'],
          ['🎲 Zo žartu', ['zart', 'hra', 'druha', 'dva'], 'Zo žartu na číslo pomoci nikdy nevoláme, aby sme nezdržovali záchranárov.']
        ],
        [
          ['🗣️ Povedať čo a kde', ['povedat', 'kde', 'pokojne', 'prva', 'jedna'], 'Výborne! Pokojne odpovieme na otázky operátora a počkáme na jeho pokyny.'],
          ['📵 Rýchlo zložiť', ['zlozit', 'mlcat', 'druha', 'dva'], 'Keby sme zložili, záchranári by nevedeli kam prísť. Miško zostal pokojne na linke.']
        ]
      ],
      endQuestion: 'Páčila sa ti rozprávka o dôležitom čísle? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'kacka_tenky_lad',
      day: 1,
      date: '2026-12-22',
      badge: 'Utorok • Zimná bezpečnosť',
      emoji: '🦆🧊',
      image: 'images/stories/kacka_rieka.svg',
      title: 'Kačka Kaja a tenký ľad',
      subtitle: 'Poučenie: Na zamrznutú vodu nikdy nevstupujeme bez dospelého.',
      sounds: ['kacka', 'potok', 'vietor'],
      texts: [
        'Kačka Kaja prikráčala k svojmu obľúbenému rybníku a veľmi sa prekvapila, keď ho uvidela pokrytý ligotavým ľadom.',
        'Spod ľadovej škrupinky sa však ozývalo tiché žblnkanie, ktoré prezrádzalo, že ľad ešte vôbec nie je pevný.',
        'Studený vietor odfúkol sneh pri brehu a odhalil dlhú prasklinu tiahnucu sa až k trstine.',
        'Kaja sa zachovala veľmi múdro: na tenký ľad nevstúpila a zostala stáť na bezpečnom chodníčku na brehu.',
        'Ostatné kačky ju pochválili za opatrnosť. Poučenie: Na zamrznutý rybník či potok nikdy nevstupujeme bez dovolenia dospelého!'
      ],
      questions: [
        'Čo urobí kačka Kaja pri zamrznutom rybníku? Zostane na bezpečnom brehu, alebo sama vybehne na ľad?',
        'Ak sa niekomu zakotúľa lopta na ľad, čo má urobiť? Zavolať na pomoc dospelého, alebo po ňu bežať sám?'
      ],
      choices: [
        [
          ['🏞️ Zostať na brehu', ['breh', 'zostat', 'prva', 'jedna'], 'Správne! Bezpečie je vždy na prvom mieste, lebo tenký ľad sa ľahko prelomí.'],
          ['⛸️ Vybehnúť na ľad', ['lad', 'vstupit', 'druha', 'dva'], 'Pozor, tenký ľad by sa mohol prelomiť! Kaja radšej zostala pekne na brehu.']
        ],
        [
          ['🧑 Zavolať dospelého', ['dospely', 'zavolat', 'prva', 'jedna'], 'Výborne! Žiadna hračka nie je dôležitejšia než naše zdravie a bezpečie.'],
          ['🏃 Bežať po loptu', ['lopta', 'vybehnut', 'druha', 'dva'], 'To by bolo veľmi nebezpečné! Kaja hneď privolala na pomoc dospelého.']
        ]
      ],
      endQuestion: 'Páčila sa ti rozprávka o kačke Kaji? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'medvedik_darcek',
      day: 2,
      date: '2026-12-23',
      badge: 'Streda • Vďačnosť a láska',
      emoji: '🐻🎁',
      image: 'images/stories/macko_med.svg',
      title: 'Medvedík a darček bez mašle',
      subtitle: 'Poučenie: Najcennejší darček je úprimná pomoc, objatie a spoločný čas.',
      sounds: ['macko', 'dvere', 'smiech'],
      texts: [
        'Blížili sa sviatky a malý medvedík Brumko bol trochu smutný, lebo nemal farebný papier ani veľkú trblietavú mašľu na darček.',
        'Veľmi však chcel potešiť svoju milú starú mamu medvedicu, ktorá mu vždy čítala tie najkrajšie rozprávky.',
        'S úsmevom zaklopal na jej drevené dvere a ponúkol jej, že jej pomôže naukladať voňavé polienka a upratať kuchynku.',
        'Potom si spolu sadli k teplému čajíku, porozprávali sa a stará mama ho pevne objala od samej radosti.',
        'Celým domčekom zaznel spokojný smiech. Poučenie: Láskavá pomoc a spoločný čas s blízkymi sú tie najvzácnejšie dary na svete!'
      ],
      questions: [
        'Čo má Brumko urobiť, keď nemá veľký kúpený darček? S láskou darovať svoju pomoc, alebo sa smutne hanbiť?',
        'Po upratovaní sa má Brumko ponáhľať preč, alebo chvíľku zostať pri starej mame?'
      ],
      choices: [
        [
          ['🤲 Darovať svoju pomoc', ['pomoct', 'pomoc', 'prva', 'jedna'], 'Krásne! Pomoc od srdca vždy poteší viac než akákoľvek mašľa.'],
          ['😔 Smutne sa hanbiť', ['hanbit', 'smutny', 'druha', 'dva'], 'Najkrajšie dary nemusia stáť vôbec nič! Brumko s radosťou pomohol.']
        ],
        [
          ['💛 Zostať pri nej', ['zostat', 'spolu', 'babka', 'prva', 'jedna'], 'Výborne! Spoločne strávený čas je pre našich blízkych ten najväčší dar.'],
          ['🏃 Ponáhľať sa preč', ['prec', 'utekat', 'druha', 'dva'], 'Stará mama sa tešila práve na jeho spoločnosť. Brumko pri nej rád zostal.']
        ]
      ],
      endQuestion: 'Páčila sa ti rozprávka o medvedíkovi Brumkovi? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'zvoncek_pokoj',
      day: 3,
      date: '2026-12-24',
      badge: 'Štvrtok • Sviatočný pokoj',
      emoji: '🔔💛',
      image: 'images/stories/koncert.svg',
      title: 'Zvonček, ktorý počkal na všetkých',
      subtitle: 'Poučenie: Na sviatok myslíme aj na tých, ktorí sú sami, a nikoho nevynecháme.',
      sounds: ['zvoncek', 'dvere', 'organ'],
      texts: [
        'Malý zlatý zvonček sa už nevedel dočkať, kedy svojim cinkaním oznámi začiatok krásneho sviatočného večera.',
        'Všimol si však, že na konci uličky sedí sused vĺčik doma úplne sám a spoza okna pozerá na svetielka.',
        'Kamaráti preto nezaváhali, prišli k jeho domčeku a milo zaklopali na drevené dvere.',
        'S úsmevom ho pozvali k spoločnému sviatočnému stolu, aby ani jedno srdiečko nezostalo osamote.',
        'Vzápätí sa rozozvučal slávnostný organ a celá sála zažiarila radosťou. Poučenie: Šťastie rastie vtedy, keď nikoho nenecháme samého!'
      ],
      questions: [
        'Majú kamaráti začať sviatočný večer bez vĺčika, alebo ho najprv láskavo pozvať?',
        'Ako vĺčika privítajú pri dverách? S otvorenou náručou, alebo mu povedia, aby odišiel?'
      ],
      choices: [
        [
          ['🚪 Pozvať vĺčika', ['pozvat', 'vlk', 'prva', 'jedna'], 'Nádherné! Skutoční kamaráti nezabudnú na nikoho.'],
          ['🔔 Začať bez neho', ['bez', 'zazvonit', 'druha', 'dva'], 'To by bolo vĺčikovi veľmi ľúto! Kamaráti poňho radšej s úsmevom prišli.']
        ],
        [
          ['🤗 Láskavo privítať', ['privitat', 'laskavo', 'prva', 'jedna'], 'Správne! Pri sviatočnom stole má miesto každý kamarát.'],
          ['👋 Poslať ho preč', ['prec', 'odist', 'druha', 'dva'], 'To by nikomu radosť neurobilo. Všetci vĺčika láskavo privítali dnu.']
        ]
      ],
      endQuestion: 'Páčila sa ti vianočná rozprávka o zvončeku? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'vlacik_trpezlivost',
      day: 4,
      date: '2026-12-25',
      badge: 'Piatok • Trpezlivosť',
      emoji: '🚂⏳',
      image: 'images/stories/kapitan.svg',
      title: 'Vláčik, ktorý sa naučil čakať',
      subtitle: 'Poučenie: Keď musíme čakať, pokojne dýchame a správame sa ohľaduplne.',
      sounds: ['vlak', 'hodiny', 'gitara'],
      texts: [
        'Na malej stanici už veselo pufkal vláčik Vili a veľmi sa ponáhľal vyraziť na svoju výletnú jazdu.',
        'Pán výpravca však ešte pomáhal malým cestujúcim bezpečne nastúpiť do posledného vagónika.',
        'Hodiny na stanici pomaly tikali a Vili začal byť netrpezlivý, až mu para tancovala okolo komína.',
        'Zhlboka sa nadýchol, upokojil sa a trpezlivo počkal na zelený signál, aby nikto neprišiel k úrazu.',
        'Na ceste mu potom gitara zahrala veselú cestovnú pesničku. Poučenie: Trpezlivosť nám pomáha, aby sme všetko robili bezpečne a s úsmevom!'
      ],
      questions: [
        'Má vláčik Vili vyraziť skôr bez signálu, alebo trpezlivo počkať na pokyn výpravcu?',
        'Čo pomáha, keď musíme chvíľku čakať? Pokojne dýchať, alebo hlasno hundrať?'
      ],
      choices: [
        [
          ['⏳ Trpezlivo počkať', ['pockat', 'signal', 'prva', 'jedna'], 'Správne! Vláčik smie odísť až vtedy, keď všetci cestujúci bezpečne sedia.'],
          ['🚂 Vyraziť skôr', ['vyrazit', 'skor', 'druha', 'dva'], 'To by nebolo bezpečné pre cestujúcich! Vili pekne počkal na signál.']
        ],
        [
          ['💨 Pokojne dýchať', ['nadych', 'pokoj', 'prva', 'jedna'], 'Výborne! S pokojným dychom ubehne čakanie oveľa rýchlejšie.'],
          ['📣 Hlasno hundrať', ['hundrat', 'kricat', 'druha', 'dva'], 'Hundranie nič neurýchli. Vili sa radšej pekne upokojil.']
        ]
      ],
      endQuestion: 'Páčila sa ti rozprávka o vláčiku Vilim? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'macka_navsteva',
      day: 5,
      date: '2026-12-26',
      badge: 'Sobota • Slušná návšteva',
      emoji: '🐱🏠',
      image: 'images/stories/vecer.svg',
      title: 'Mačička Mica na návšteve',
      subtitle: 'Poučenie: Na návšteve pekne pozdravíme, zaklopeme, poprosíme a poďakujeme.',
      sounds: ['macka', 'dvere', 'potlesk'],
      texts: [
        'Mala mačička Mica sa v sobotu po prvýkrát vybrala na návštevu do útulného domčeka svojej kamarátky kozičky.',
        'Pred dverami sa pekne zastavila, uhladila si kožúštek a slušne zaklopala.',
        'Kozička jej s radosťou otvorila, ponúkla jej teplý čajík a ukrojila kúsok koláčika.',
        'Mica za všetko pekne poprosila, poďakovala a správala sa ako naozajstná slušná návštevníčka.',
        'Pri odchode jej všetci kamaráti radostne zatlieskali. Poučenie: Čarovné slovíčka prosím a ďakujem robia každú návštevu krásnou!'
      ],
      questions: [
        'Čo má mačička Mica urobiť pred dverami kamarátky? Slušne zaklopať, alebo vbehnúť dnu bez opýtania?',
        'Ako si má Mica vypýtať čajík a koláčik? Slovíčkami prosím a ďakujem, alebo ich zobrať bez slova?'
      ],
      choices: [
        [
          ['🚪 Slušne zaklopať', ['zaklopat', 'dvere', 'prva', 'jedna'], 'Správne! Vždy najprv zaklopeme a počkáme, kým nás pozvú ďalej.'],
          ['🏃 Vbehnúť bez opýtania', ['vbehnut', 'bez', 'druha', 'dva'], 'To by sa nepatrilo! Mica sa vrátila a slušne zaklopala na dvere.']
        ],
        [
          ['💬 Prosím a ďakujem', ['prosim', 'dakujem', 'prva', 'jedna'], 'Výborne! Slušné slovíčka vždy vyčaria úsmev na tvári.'],
          ['🙊 Zobrať bez slova', ['bez slova', 'zobrat', 'druha', 'dva'], 'To by nebolo zdvorilé. Mica pekne poprosila aj poďakovala.']
        ]
      ],
      endQuestion: 'Páčila sa ti rozprávka o mačičke Mice? Povedz „ďalšia rozprávka“, alebo „domov“.'
    },
    {
      id: 'budik_oddych',
      day: 6,
      date: '2026-12-27',
      badge: 'Nedeľa • Oddych a spánok',
      emoji: '⏰🌙',
      image: 'images/stories/hodiny_upratovanie.svg',
      title: 'Budík, ktorý nechcel spať',
      subtitle: 'Poučenie: Naše telo potrebuje cez deň pohyb a v noci pokojný spánok.',
      sounds: ['budik', 'vysavac', 'flauta'],
      texts: [
        'Veselý budík Bim cinkal celé dni a jedného večera sa rozhodol, že sa mu vôbec nechce ísť odpočívať.',
        'Lenže na druhý deň ráno bol taký unavený, že mu ledva stačil dych na malé cinknutie.',
        'Cez deň preto pomohol upratať izbičku, zahral sa vonku a večer si pripravil tiché miestečko na spánok.',
        'Všetky hlasné zvuky v izbe sa stíšili a Bim si konečne ľahol pod teplú perinku.',
        'O chvíľu mu flauta zahrala jemnú uspávanku a Bim pokojne zaspinkal. Poučenie: Pravidelný spánok dodá telu silu a radosť do nového dňa!'
      ],
      questions: [
        'Čo má budík Bim urobiť v noci, aby mal ráno dosť síl? Pokojne si oddýchnuť, alebo zvoniť celú noc?',
        'Ako má vyzerať izbička tesne pred spaním? Má byť stíšená a pokojná, alebo plná hlasných zvukov?'
      ],
      choices: [
        [
          ['🌙 Pokojne si oddýchnuť', ['spat', 'oddych', 'prva', 'jedna'], 'Správne! Zdravý spánok v noci dopĺňa našu energiu.'],
          ['⏰ Zvoniť celú noc', ['zvonit', 'noc', 'druha', 'dva'], 'Po prebdenej noci by bol každý unavený! Bim sa radšej pekne uložil spať.']
        ],
        [
          ['🤫 Stíšená a pokojná', ['ticho', 'stisit', 'prva', 'jedna'], 'Výborne! V tichej a pokojnej izbičke sa zaspáva najrýchlejšie.'],
          ['📢 Plná hlasných zvukov', ['hlasno', 'hluk', 'druha', 'dva'], 'Hluk by spánok len rušil. Bim pred spaním pekne všetko stíšil.']
        ]
      ],
      endQuestion: 'Páčila sa ti rozprávka o budíku Bimovi? Povedz „ďalšia rozprávka“, alebo „domov“.'
    }
  ];

  const EN = [
    {
      id: 'liska_tiche_uska',
      day: 0,
      date: '2026-12-14',
      badge: 'Monday • Hearing & Calm',
      emoji: '🦊👂',
      image: 'images/stories/bobik.svg',
      title: 'Lili the Fox and Her Tired Ears',
      subtitle: 'Moral: Turn down loud sounds and protect your ears.',
      sounds: ['vietor', 'bubon', 'flauta'],
      texts: [
        'One sunny morning, little fox Lili sat at the edge of the forest listening to the gentle wind in the leaves.',
        'Suddenly a very loud concert started on the meadow, far too strong for her sensitive ears.',
        'The big drum boomed so loudly that Lili covered her ears and asked her friend Hedgehog for advice.',
        'Kind Hedgehog guided her to a quieter spot under an old oak tree where her ears felt much better.',
        'Soon a gentle flute played across the meadow, and everyone saw how lovely soft music sounds. Moral: When a sound hurts your ears, move away and tell an adult!'
      ],
      questions: [
        'What should Lili do when a sound is too loud? Move a little farther away, or stay right next to the drum?',
        'Where do tired ears rest best? In peaceful quiet, or with even louder noise?'
      ],
      choices: [
        [
          ['🔉 Move farther away', ['move', 'away', 'one', 'first'], 'Right! Lili wisely stepped back to protect her hearing.'],
          ['🥁 Stay by the drum', ['stay', 'drum', 'two', 'second'], 'Her ears would get even more tired! Lili moved to a quieter spot.']
        ],
        [
          ['🤫 Peaceful quiet', ['quiet', 'rest', 'one', 'first'], 'Great! Our ears love calm, quiet, and gentle music.'],
          ['📢 Louder noise', ['noise', 'loud', 'two', 'second'], 'More noise would not help. The friends turned the music down.']
        ]
      ],
      endQuestion: 'Did you enjoy Lili’s story? Say "next story" or "home".'
    },
    {
      id: 'srncek_snehova_stopa',
      day: 1,
      date: '2026-12-15',
      badge: 'Tuesday • Helping Animals',
      emoji: '🦌🐦',
      image: 'images/stories/organ_zima.svg',
      title: 'The Deer and the Snowy Track',
      subtitle: 'Moral: Always call an adult to help an injured animal.',
      sounds: ['vietor', 'kukulienka', 'potok'],
      texts: [
        'On a frosty winter walk, little Sam spotted tiny tracks in the fresh snow as the wind whispered through the trees.',
        'The tracks led right to a snowy bush where a cold little bird was chirping weakly.',
        'Under a branch sat a tired feathered friend whose wing was too cold to fly back up to the tree.',
        'Sam remembered to never pick up a hurt animal alone, so he hurried to call a trusted adult.',
        'By the stream they met a kind forest ranger who gently warmed the bird and brought it to animal rescuers. Moral: Always call an adult when an animal needs help!'
      ],
      questions: [
        'How should Sam walk on the slippery snowy path? Carefully and slowly, or run without looking?',
        'What should Sam do for the cold little bird? Call an adult for help, or carry it alone?'
      ],
      choices: [
        [
          ['👣 Walk carefully', ['careful', 'slow', 'one', 'first'], 'Right! We always walk carefully on snow and ice.'],
          ['🏃 Run fast', ['run', 'fast', 'two', 'second'], 'Watch out, snow is slippery! Sam slowed down safely.']
        ],
        [
          ['🧑 Call an adult', ['adult', 'help', 'one', 'first'], 'Great! An adult knows how to help animals safely.'],
          ['👐 Carry it alone', ['alone', 'carry', 'two', 'second'], 'The bird might be hurt or scared. Sam called the ranger.']
        ]
      ],
      endQuestion: 'Did you enjoy this winter story? Say "next story" or "home".'
    },
    {
      id: 'svetluska_reflexka',
      day: 2,
      date: '2026-12-16',
      badge: 'Wednesday • Road Safety',
      emoji: '🚲✨',
      image: 'images/stories/bicykel_prilba.svg',
      title: 'The Shiny Reflector',
      subtitle: 'Moral: Wear reflectors in the dark and cross with an adult.',
      sounds: ['bicykel', 'auto', 'zvoncek'],
      texts: [
        'When winter dusk arrived early, little Ella walked home wearing her dark warm coat.',
        'Her bright reflector friend reminded her that drivers can see children much sooner when they wear something shiny.',
        'At the crosswalk, a car passed by and Ella stopped neatly at the curb to listen carefully.',
        'She held her mom’s hand tightly and looked both left and right until the road was completely clear.',
        'When they reached the other side safely, their gate bell rang happily. Moral: Reflectors, an adult’s hand, and listening ears keep us safe!'
      ],
      questions: [
        'What should Ella clip onto her coat at dusk? A shiny reflector, or nothing at all?',
        'How should she cross the street? Holding an adult’s hand, or running alone?'
      ],
      choices: [
        [
          ['✨ A shiny reflector', ['reflector', 'bright', 'one', 'first'], 'Right! Reflectors shine in headlights so drivers see us sooner.'],
          ['🌑 Nothing at all', ['nothing', 'dark', 'two', 'second'], 'She would be hard to see in a dark coat! Ella clipped on her reflector.']
        ],
        [
          ['🤝 With an adult', ['adult', 'hand', 'one', 'first'], 'Great! Always stop, listen, and cross with an adult.'],
          ['🏃 Run alone', ['alone', 'run', 'two', 'second'], 'That is unsafe! Ella waited for her mom.']
        ]
      ],
      endQuestion: 'Did you like the reflector story? Say "next story" or "home".'
    },
    {
      id: 'levik_dych',
      day: 3,
      date: '2026-12-17',
      badge: 'Thursday • Feelings & Calm',
      emoji: '🦁💨',
      image: 'images/stories/safari_slon.svg',
      title: 'Leo’s Brave Breath',
      subtitle: 'Moral: Calm anger with deep breaths and kind words.',
      sounds: ['lev', 'vietor', 'smiech'],
      texts: [
        'Little lion Leo built a tall block tower all morning, and playful Monkey accidentally bumped it down.',
        'A big wave of anger bubbled inside Leo, making him want to roar loudly across the room.',
        'Then the gentle wind reminded him of a magic trick: pause and take three slow, deep breaths.',
        'Leo breathed in calmly and told Monkey with kind words that he felt sad about his fallen tower.',
        'Monkey apologized right away and together they built an even taller tower filled with laughter. Moral: Feelings are okay, hurting others is not — breaths and words help!'
      ],
      questions: [
        'What should Leo do when he feels very angry? Take a deep breath, or push Monkey?',
        'How should he share his feelings? With calm words, or by shouting?'
      ],
      choices: [
        [
          ['💨 Take a deep breath', ['breathe', 'breath', 'one', 'first'], 'Awesome! Slow breaths calm our whole body.'],
          ['🫷 Push Monkey', ['push', 'hit', 'two', 'second'], 'Hurting a friend never helps. Leo took a deep breath instead.']
        ],
        [
          ['🗣️ Calm words', ['calm', 'speak', 'one', 'first'], 'Exactly! Calm words help friends understand how we feel.'],
          ['📣 Shout loudly', ['shout', 'yell', 'two', 'second'], 'Shouting only scares friends. Leo used kind words.']
        ]
      ],
      endQuestion: 'Did you enjoy Leo’s story? Say "next story" or "home".'
    },
    {
      id: 'kvapka_setri',
      day: 4,
      date: '2026-12-18',
      badge: 'Friday • Saving Water',
      emoji: '💧🌱',
      image: 'images/stories/kvapka.svg',
      title: 'Dorothy the Water Drop',
      subtitle: 'Moral: Clean water is precious, so never waste it.',
      sounds: ['potok', 'sprcha', 'dazd'],
      texts: [
        'Cheerful water drop Dorothy travelled from a clear forest stream all the way to little Mike’s bathroom.',
        'While Mike brushed his teeth, Dorothy noticed lots of clean water running straight down the drain.',
        'Mike smiled, turned off the tap while brushing, and saved dozens of tiny drops.',
        'Dorothy thanked him because people, animals, and flowers all need clean water to live.',
        'That evening a gentle rain watered the garden. Moral: Always save water and use only what you need!'
      ],
      questions: [
        'What should Mike do with the tap while brushing his teeth? Close it neatly, or leave it running?',
        'How should we take a shower? For just enough time, or let water run to waste?'
      ],
      choices: [
        [
          ['🚰 Close the tap', ['close', 'tap', 'one', 'first'], 'Great! Not a single precious drop goes to waste.'],
          ['💦 Leave it running', ['running', 'leave', 'two', 'second'], 'Water is precious for nature! Mike turned it off right away.']
        ],
        [
          ['⏱️ Just enough time', ['short', 'sensibly', 'one', 'first'], 'Right! After washing with soap, we turn off the shower.'],
          ['🚿 Waste water', ['waste', 'long', 'two', 'second'], 'We never waste clean water so everyone has enough.']
        ]
      ],
      endQuestion: 'Did you like Dorothy’s story? Say "next story" or "home".'
    },
    {
      id: 'sovicka_tajomstvo',
      day: 5,
      date: '2026-12-19',
      badge: 'Saturday • Trust & Safety',
      emoji: '🦉💛',
      image: 'images/stories/vecer.svg',
      title: 'Owl’s Heavy Secret',
      subtitle: 'Moral: Always tell a trusted adult about scary secrets.',
      sounds: ['sova', 'dvere', 'flauta'],
      texts: [
        'One evening, little owl Sofia sat on a branch and hooted much more sadly than usual.',
        'A frightening secret sat heavy inside her heart and made her feel worried.',
        'Soon the treehouse door opened where her kind mother owl waited with a warm hug.',
        'Sofia gathered courage and told her mom everything while mom listened patiently.',
        'A peaceful flute played nearby and Sofia felt light and safe again. Moral: You never have to keep a scary secret all by yourself!'
      ],
      questions: [
        'What should Sofia do when a secret scares her? Tell a trusted adult, or stay silent alone?',
        'How should an adult respond? Listen kindly and help, or laugh at her?'
      ],
      choices: [
        [
          ['🧑 Tell a trusted adult', ['adult', 'tell', 'one', 'first'], 'Right! We can always talk to mom, dad, or a teacher.'],
          ['🙊 Stay silent alone', ['silent', 'alone', 'two', 'second'], 'Sofia never has to face fear alone. She called her mom.']
        ],
        [
          ['👂 Listen and help', ['listen', 'help', 'one', 'first'], 'Exactly! Trusted adults always listen and help find a solution.'],
          ['😂 Laugh at her', ['laugh', 'two', 'second'], 'Laughing never helps. Mom listened with love.']
        ]
      ],
      endQuestion: 'Did you enjoy Sofia’s story? Say "next story" or "home".'
    },
    {
      id: 'vlocka_spolupraca',
      day: 6,
      date: '2026-12-20',
      badge: 'Sunday • Teamwork',
      emoji: '❄️🐻',
      image: 'images/stories/organ_zima.svg',
      title: 'The Snowflake That Joined the Forest',
      subtitle: 'Moral: Big jobs become easy when we work together.',
      sounds: ['vietor', 'macko', 'potlesk'],
      texts: [
        'At night a strong winter wind piled deep snow right across the forest trail.',
        'Little Rabbit wanted to visit his friends for tea, but he could not shovel all that snow alone.',
        'Strong Bear arrived with a shovel and other friends brought brushes so they could clear the path together.',
        'Every friend helped in their own way and the snow disappeared in no time.',
        'When the path was clear, the whole forest clapped with joy. Moral: Teamwork makes even the biggest job easy and fun!'
      ],
      questions: [
        'What should Rabbit do when the snow is too heavy? Ask friends for help, or give up sadly?',
        'How will the animals finish faster? Share the work together, or argue?'
      ],
      choices: [
        [
          ['🤝 Ask for help', ['help', 'ask', 'one', 'first'], 'Right! Asking friends for help is wise and brave.'],
          ['😔 Give up sadly', ['give up', 'two', 'second'], 'Rabbit does not have to do it alone! He called his friends.']
        ],
        [
          ['🧹 Share the work', ['share', 'together', 'one', 'first'], 'Great! When everyone does one piece, the job finishes fast.'],
          ['💢 Argue', ['argue', 'two', 'second'], 'Arguing clears no snow. They happily worked together.']
        ]
      ],
      endQuestion: 'Did you enjoy Sunday’s story? Say "next story" or "home".'
    },
    {
      id: 'telefon_na_112',
      day: 0,
      date: '2026-12-21',
      badge: 'Monday • Emergency Help',
      emoji: '📞🚑',
      image: 'images/stories/zachranari.svg',
      title: 'The Phone and an Important Number',
      subtitle: 'Moral: Call 112 only in a real emergency.',
      sounds: ['telefon', 'sanitka', 'hasici'],
      texts: [
        'One afternoon the red telephone rang and Grandpa taught little Mike about the most important emergency number.',
        'He explained that number 112 is only for real emergencies when someone needs fast rescue.',
        'A few days later smoke rose behind the fence and an adult needed to call rescuers quickly.',
        'Mike remembered Grandpa’s lesson and calmly helped say what happened and where they lived.',
        'Rescuers arrived with flashing sirens right in time. Moral: Call 112 only in real danger and always tell the truth!'
      ],
      questions: [
        'When may we call emergency number 112? Only in real danger, or as a joke?',
        'How should we talk to the operator? Calmly say what happened and where, or hang up?'
      ],
      choices: [
        [
          ['🆘 Only in real danger', ['danger', 'help', 'one', 'first'], 'Right! The line must stay open for people who need rescue.'],
          ['🎲 As a joke', ['joke', 'game', 'two', 'second'], 'Never call as a joke! Someone might truly need help.']
        ],
        [
          ['🗣️ Say what and where', ['what', 'where', 'calm', 'one', 'first'], 'Great! Answer calmly and follow the operator’s directions.'],
          ['📵 Hang up quickly', ['hang up', 'silent', 'two', 'second'], 'Hanging up leaves rescuers guessing. Mike stayed on the line.']
        ]
      ],
      endQuestion: 'Did you enjoy this safety story? Say "next story" or "home".'
    },
    {
      id: 'kacka_tenky_lad',
      day: 1,
      date: '2026-12-22',
      badge: 'Tuesday • Winter Safety',
      emoji: '🦆🧊',
      image: 'images/stories/kacka_rieka.svg',
      title: 'Kaya Duck and the Thin Ice',
      subtitle: 'Moral: Never step onto frozen water without an adult.',
      sounds: ['kacka', 'potok', 'vietor'],
      texts: [
        'Kaya Duck waddled to her favorite pond and gasped when she saw it covered in shiny ice.',
        'Underneath the frozen crust, she could still hear water bubbling softly.',
        'The cold wind brushed snow off the bank and revealed a long crack in the ice.',
        'Kaya made a very smart choice: she stayed off the thin ice on the safe path.',
        'Her duck friends praised her for staying safe. Moral: Never step onto frozen ponds or streams without an adult!'
      ],
      questions: [
        'What should Kaya do by the frozen pond? Stay on the safe bank, or step onto the ice alone?',
        'If a ball rolls onto the ice, should she call an adult or run after it?'
      ],
      choices: [
        [
          ['🏞️ Stay on the bank', ['bank', 'stay', 'one', 'first'], 'Right! Safety always comes first because thin ice breaks easily.'],
          ['⛸️ Step on the ice', ['ice', 'step', 'two', 'second'], 'Thin ice can crack! Kaya stayed safely on the bank.']
        ],
        [
          ['🧑 Call an adult', ['adult', 'call', 'one', 'first'], 'Great! No toy is more important than your safety.'],
          ['🏃 Run after the ball', ['ball', 'run', 'two', 'second'], 'That is very dangerous! Kaya called an adult right away.']
        ]
      ],
      endQuestion: 'Did you enjoy Kaya’s story? Say "next story" or "home".'
    },
    {
      id: 'medvedik_darcek',
      day: 2,
      date: '2026-12-23',
      badge: 'Wednesday • Gratitude & Love',
      emoji: '🐻🎁',
      image: 'images/stories/macko_med.svg',
      title: 'The Bear’s Gift Without a Bow',
      subtitle: 'Moral: Kind help, hugs, and time together are the best gifts.',
      sounds: ['macko', 'dvere', 'smiech'],
      texts: [
        'The holidays were near and little bear Bruno felt sad because he had no shiny paper or big bow for a present.',
        'Still, he wanted to bring joy to his sweet Grandma Bear who always read him stories.',
        'He knocked warmly on her door and offered to help stack firewood and tidy her kitchen.',
        'Afterward they sipped warm tea together, talked, and shared the biggest hug.',
        'Happy laughter filled the whole house. Moral: Helping hands and time together are the most precious gifts of all!'
      ],
      questions: [
        'What should Bruno do without a wrapped gift? Offer his loving help, or feel ashamed?',
        'After tidying up, should he hurry away or stay with Grandma?'
      ],
      choices: [
        [
          ['🤲 Offer his help', ['help', 'offer', 'one', 'first'], 'Lovely! Help from the heart brings more joy than any ribbon.'],
          ['😔 Feel ashamed', ['ashamed', 'sad', 'two', 'second'], 'The best gifts cost nothing! Bruno gladly helped.']
        ],
        [
          ['💛 Stay with Grandma', ['stay', 'together', 'one', 'first'], 'Great! Time together is the best gift for family.'],
          ['🏃 Hurry away', ['away', 'run', 'two', 'second'], 'Grandma loved his company. Bruno stayed happily.']
        ]
      ],
      endQuestion: 'Did you like Bruno’s story? Say "next story" or "home".'
    },
    {
      id: 'zvoncek_pokoj',
      day: 3,
      date: '2026-12-24',
      badge: 'Thursday • Holiday Peace',
      emoji: '🔔💛',
      image: 'images/stories/koncert.svg',
      title: 'The Bell That Waited for Everyone',
      subtitle: 'Moral: Think of lonely friends and include everyone.',
      sounds: ['zvoncek', 'dvere', 'organ'],
      texts: [
        'A little golden bell was eager to ring and announce the start of a joyful holiday evening.',
        'Then it noticed Wolf sitting all alone at the end of the lane watching the warm lights.',
        'The friends hurried over and knocked kindly on Wolf’s wooden door.',
        'They smiled and invited him to join their table so nobody would be left alone.',
        'Then a grand pipe organ filled the hall with warm music. Moral: Joy grows bigger when nobody is left out!'
      ],
      questions: [
        'Should the friends begin without Wolf, or invite him first?',
        'How should they greet Wolf at the door? Welcome him warmly, or send him away?'
      ],
      choices: [
        [
          ['🚪 Invite Wolf', ['invite', 'wolf', 'one', 'first'], 'Beautiful! True friends never leave anyone behind.'],
          ['🔔 Begin without him', ['without', 'begin', 'two', 'second'], 'Wolf would feel so lonely! The friends went to invite him.']
        ],
        [
          ['🤗 Welcome him warmly', ['welcome', 'kind', 'one', 'first'], 'Right! Every friend belongs at the table.'],
          ['👋 Send him away', ['away', 'leave', 'two', 'second'], 'That would make him sad. Everyone welcomed him inside.']
        ]
      ],
      endQuestion: 'Did you enjoy this holiday story? Say "next story" or "home".'
    },
    {
      id: 'vlacik_trpezlivost',
      day: 4,
      date: '2026-12-25',
      badge: 'Friday • Patience',
      emoji: '🚂⏳',
      image: 'images/stories/kapitan.svg',
      title: 'The Train That Learned to Wait',
      subtitle: 'Moral: When we wait, breathe calmly and be considerate.',
      sounds: ['vlak', 'hodiny', 'gitara'],
      texts: [
        'At the little station, train Vili puffed happily and felt eager to start his journey.',
        'The stationmaster was still helping passengers board the last carriage safely.',
        'The clock ticked slowly and Vili grew impatient with steam dancing around his chimney.',
        'He took a deep breath, calmed down, and waited for the safe green signal.',
        'Along the tracks a guitar played a cheerful song. Moral: Patience keeps every journey safe and happy!'
      ],
      questions: [
        'Should Vili leave before the signal, or wait patiently for the stationmaster?',
        'What helps when we have to wait? Breathing calmly, or grumbling loudly?'
      ],
      choices: [
        [
          ['⏳ Wait patiently', ['wait', 'signal', 'one', 'first'], 'Right! A train only leaves once everyone is safely seated.'],
          ['🚂 Leave early', ['leave', 'early', 'two', 'second'], 'That would be unsafe! Vili waited for the green signal.']
        ],
        [
          ['💨 Breathe calmly', ['breathe', 'calm', 'one', 'first'], 'Great! Waiting feels much easier with calm breaths.'],
          ['📣 Grumble loudly', ['grumble', 'shout', 'two', 'second'], 'Grumbling never speeds things up. Vili stayed calm.']
        ]
      ],
      endQuestion: 'Did you enjoy Vili’s story? Say "next story" or "home".'
    },
    {
      id: 'macka_navsteva',
      day: 5,
      date: '2026-12-26',
      badge: 'Saturday • Good Manners',
      emoji: '🐱🏠',
      image: 'images/stories/vecer.svg',
      title: 'Mica Visits a Friend',
      subtitle: 'Moral: Knock politely, say please, and say thank you.',
      sounds: ['macka', 'dvere', 'potlesk'],
      texts: [
        'Little kitty Mica visited her goat friend’s cozy home for the very first time.',
        'She stopped neatly outside the door and knocked politely.',
        'Her friend smiled, opened the door, and offered warm tea and a slice of cake.',
        'Mica said please and thank you for everything like a wonderful guest.',
        'When she left, everyone clapped with joy. Moral: Magic words like please and thank you brighten every visit!'
      ],
      questions: [
        'What should Mica do at her friend’s door? Knock politely, or rush inside?',
        'How should she ask for tea and cake? Say please and thank you, or take it silently?'
      ],
      choices: [
        [
          ['🚪 Knock politely', ['knock', 'door', 'one', 'first'], 'Right! Always knock and wait to be invited inside.'],
          ['🏃 Rush inside', ['rush', 'inside', 'two', 'second'], 'That would not be polite! Mica knocked nicely at the door.']
        ],
        [
          ['💬 Please and thank you', ['please', 'thank', 'one', 'first'], 'Great! Polite words always bring big smiles.'],
          ['🙊 Take silently', ['take', 'silent', 'two', 'second'], 'That is not polite. Mica kindly said please and thank you.']
        ]
      ],
      endQuestion: 'Did you enjoy Mica’s visit? Say "next story" or "home".'
    },
    {
      id: 'budik_oddych',
      day: 6,
      date: '2026-12-27',
      badge: 'Sunday • Rest & Sleep',
      emoji: '⏰🌙',
      image: 'images/stories/hodiny_upratovanie.svg',
      title: 'The Clock That Would Not Sleep',
      subtitle: 'Moral: Our bodies need active play by day and restful sleep at night.',
      sounds: ['budik', 'vysavac', 'flauta'],
      texts: [
        'Cheerful clock Bim rang all day long and decided one evening he did not want to rest.',
        'The next morning he felt so sleepy he could barely ring a tiny chime.',
        'So by day he helped tidy the room and played outside, then prepared a quiet bedtime corner.',
        'All loud noises quietened down and Bim tucked himself under a cozy blanket.',
        'A gentle flute played a sweet lullaby as Bim drifted off to sleep. Moral: Regular sleep gives our body strength for a brand-new day!'
      ],
      questions: [
        'What should Bim do at night so he feels strong in the morning? Rest peacefully, or ring all night?',
        'How should the bedroom feel before sleep? Quiet and calm, or full of loud sounds?'
      ],
      choices: [
        [
          ['🌙 Rest peacefully', ['sleep', 'rest', 'one', 'first'], 'Right! Healthy sleep refills all our energy.'],
          ['⏰ Ring all night', ['ring', 'night', 'two', 'second'], 'Staying awake makes everyone tired! Bim went to sleep.']
        ],
        [
          ['🤫 Quiet and calm', ['quiet', 'calm', 'one', 'first'], 'Great! A peaceful room helps us fall asleep easily.'],
          ['📢 Full of loud sounds', ['loud', 'noise', 'two', 'second'], 'Loud noise disturbs sleep. Bim quietened everything down.']
        ]
      ],
      endQuestion: 'Did you enjoy Bim’s story? Say "next story" or "home".'
    }
  ];

  api.STORIES.sk.push(...SK.map((story) => makeStory(story, 'sk')));
  api.STORIES.en.push(...EN.map((story) => makeStory(story, 'en')));
})();
