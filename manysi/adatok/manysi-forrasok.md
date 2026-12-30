# Manysi nyelvlecke – források és ellenőrzött alapszókincs

Állapot: 2026. december 30. · Nyelvváltozat: északi manysi, szoszvai irodalmi norma

Ez a jegyzék azt rögzíti, mire épülhet a kezdő manysi nyelvlecke, mit lehet a forrásokból szabadon felhasználni, és mit kell még szakértővel átnézetni. A hozzá tartozó szólista: `manysi-alapszokincs.csv` (156 sor).

## 1. Összefoglaló

- Két szabadon felhasználható (CC BY 4.0), gépileg feldolgozható szólista van: a Giella manysi–magyar szótár és a NorthEuraLex. Mindkettőt letöltöttem, a szókincs ezekből készült.
- Magyar nyelvű, friss, ingyen elérhető nyelvtani összefoglaló is van: *Hanti hadak, manysi mesék*.
- Manysi gépi beszéd már létezik (hanti-manszijszki fejlesztés, 2025–2026), de böngészőbe beépíthető, szabad licencű változatot nem találtam. A hangot ezért külön kell megoldani (5. pont).
- A 156 sorból 110-nél legalább két forrás egyezik, 31-nél a szó megvan több helyen, de az írásmód eltér, 15 sor egyetlen forráson áll.
- A legnagyobb bizonytalanság a magánhangzó-hosszúság jelölése és a сь/щ írásmód. Ezekben szakértői döntés kell (7. pont).

## 2. Szótárak és szólisták

| Forrás | Mit ad | Licenc | Megjegyzés |
|---|---|---|---|
| [Giella manysi–magyar szótár](https://github.com/giellalt/dict-mns-hun) (online: [vada.oahpa.no](https://vada.oahpa.no/mns/hun/)) | kb. 11 400 szócikk, 8 639 címszó, magyar, orosz és részben angol jelentéssel | CC BY 4.0 | A FinUgRevita projekt munkájára épül. Nincs benne számnév és névmás. Az igék E/3. alakban állnak. Hibát találtam benne, lásd 7. pont. |
| [NorthEuraLex 0.9](https://github.com/lexibank/northeuralex) ([northeuralex.org](http://www.northeuralex.org)) | 1 016 alapfogalom, 1 145 északi manysi alak, cirill írás + IPA | CC BY 4.0 | Forrása Rombangyejeva–Kuzakova 1982-es iskolai szótára. Az IPA-oszlopa az írásból szabályokkal készült, ezért ejtésleírásnak nem használom. |
| Wiktionary, Northern Mansi ([gépileg olvasható kivonat](https://kaikki.org/dictionary/Northern%20Mansi/index.html)) | kb. 1 100 szó, ragozási táblákkal | CC BY-SA | Munkácsi–Kálmán szótárára, a tromsøi szótárra és a müncheni adatbázisra hivatkozik. |
| Rombangyejeva–Kuzakova: *Словарь мансийско-русский и русско-мансийский* (1982) | a mai irodalmi norma alapszótára | nyomtatott | A fenti két szólista végső forrása. |
| Munkácsi Bernát – Kálmán Béla: *Wogulisches Wörterbuch* (1986) | tudományos nagyszótár, magyar jelentésekkel | nyomtatott | Könyvtárban érhető el; a vitás alakok eldöntéséhez kellene. |
| [Uralonet](http://www.uralonet.nytud.hu) | uráli etimológiai adatbázis (az UEW digitális változata) | online | A rokon szavak igazolásához ez a mérvadó. |

## 3. Nyelvtan és tananyag

- **Gugán Katalin (főszerk.): *Hanti hadak, manysi mesék: kalauz legközelebbi nyelvrokonainkhoz*** (2021). Magyar nyelvű, közérthető; „Az északi manysi" című fejezete (130. oldaltól) nyelvtani vázlat, Kálmán Béla átírásával. Ingyenes PDF: [Nyelvtudományi Kutatóközpont](https://store.nytud.hun-ren.hu/wp-content/uploads/2024/07/Hanti_hadak.pdf); megvan a [MeRSZ-ben](https://mersz.hu/dokumentum/m1063hhmm__72/) is. A manysi fejezetet magát még nem tudtam végigolvasni, csak a korábbi fejezetek manysi adatait.
- **[Wikipedia: Northern Mansi](https://en.wikipedia.org/wiki/Northern_Mansi)**: hangrendszer, szám- és esetragok, birtokos ragok, a *рӯпитаӈкве* 'dolgozik' teljes jelen idejű ragozása, köszönések. Jó kiindulás, de önmagában nem elég hiteles.
- **Kálmán Béla: *Vogul Chrestomathy*** (1965) és ***Wogulische Texte mit einem Glossar*** (1976, [REAL-EOD](https://real-eod.mtak.hu/12906)): klasszikus nyelvtan és szövegek szójegyzékkel.
- **A. N. Balangyin: manysi nyelvkönyv önálló tanulásra** (Leningrád, 1960), orosz nyelvű; a [Nyest ismertetője](https://www.nyest.hu/renhirek/manysi-nyelvkonyv-onallo-tanulasra) szerint letölthető.
- **[webnyelv.hu: Manysi számok](https://webnyelv.hu/manysi-szamok/)**: a számnevek magyar összevetéssel.
- **Előzmény:** [apPILkáció](https://preview.aclanthology.org/fix_video/2020.iwclul-1.7.pdf) (2020), magyar felületű androidos manysi szótanító. Hasonló célú, de nyelvleckéket nem ad.

## 4. Szövegek és korpuszok (későbbi leckékhez)

- **Лӯима̄ сэ̄рипос** – az egyetlen manysi nyelvű újság ([khanty-yasang.ru/luima-seripos](https://khanty-yasang.ru/luima-seripos)), archívummal. Egy szegedi tanulmány megjegyzi, hogy egyes oldalai Oroszországon kívülről nem érhetők el.
- **Ob-Ugric Database (LMU München)**: elemzett szövegek IPA-átírással és hangfelvétellel ([ismertető](https://real.mtak.hu/65044)).
- **INEL Mansi Corpus** (Sipőcz Katalin, Wagner-Nagy Beáta, 2026), nyílt hozzáférésű ([Hamburg](https://www.fdr.uni-hamburg.de/record/18715)).

## 5. Hang

| Lehetőség | Állapot |
|---|---|
| Böngésző beépített felolvasója | Manysi hangról nem tudok egyik rendszerben sem. Magyar vagy orosz hanggal felolvastatni félrevezető lenne. |
| [Etnoportál](https://ethnoportal.admhmao.ru) (JuNIIIT, Hanti-Manszijszk) | Szótár gépi felolvasással, fordító, csevegőrobot. Licencről, API-ról nem találtam adatot. |
| Gépi beszéd kutatás ([IWCLUL 2026](https://aclanthology.org/2026.iwclul-1.8.pdf)) | 52 órányi stúdiófelvételen tanított modellek; a cikk nem ad letölthető modellt. |
| [mansitranslator.ru](https://apps.apple.com/ru/app/mansi-translator/id1605940980) („Торум ащ латын") | Orosz–manysi szótár emberi (férfi és női) hangfelvételekkel. Engedély kellene. |
| Yandex Fordító | 2025 decembere óta tud manysiul (szöveg). |
| Wikimedia Commons | Néhány szabad licencű felvétel, például az Emberi Jogok Nyilatkozatának 1. cikke manysiul. |
| Ob-Ugric Database, Лӯима̄ сэ̄рипос | Anyanyelvi felvételek szövegekhez; felhasználásukhoz engedély kell. |

**Javaslat:** az első változatban írott kiejtési segítség és „Hallgasd meg" hivatkozások külső oldalakra. Beágyazott hang csak szabad licencű vagy írásban engedélyezett felvételből legyen. A legjobb megoldás egy anyanyelvi beszélővel vagy finnugor tanszékkel felvett, saját szókészlet volna.

## 6. Ábécé és átírás

A mai manysi ábécé ([Wikipedia: Mansi alphabets](https://en.wikipedia.org/wiki/Mansi_alphabets)):

А а · А̄ а̄ · Б б · В в · Г г · Д д · Е е · Е̄ е̄ · Ё ё · Ё̄ ё̄ · Ж ж · З з · И и · Ӣ ӣ · Й й · К к · Л л · М м · Н н · Ӈ ӈ · О о · О̄ о̄ · П п · Р р · С с · Т т · У у · Ӯ ӯ · Ф ф · Х х · Ц ц · Ч ч · Ш ш · Щ щ · Ъ ъ · Ы ы · Ы̄ ы̄ · Ь ь · Э э · Э̄ э̄ · Ю ю · Ю̄ ю̄ · Я я · Я̄ я̄

- A б, д, ж, з, ф, ц, ч, ш csak orosz jövevényszavakban fordul elő. A gyakorlóban ezek a végére kerülhetnek.
- A hosszú magánhangzót felülvonás jelöli (1979 óta). Jelentést különböztet meg: сам 'szem' – са̄м 'sarok'. A *Hanti hadak* szerint a hosszúság az első szótagban számít; az írás azonban később is jelöli (о̄лэн – о̄лэ̄н).
- Az oroszban nincs meg: ӈ és a felülvonásos magánhangzók.

### Magyaros átírás – tervezet (0.1)

A szólista „átírás" oszlopa ezzel a szabálysorral, gépileg készült. Betűhív segédlet, nem pontos ejtésleírás; a végleges változatot szakértővel kell egyeztetni.

| Cirill | Átírás | Kiejtés magyar fülnek |
|---|---|---|
| а / а̄ | a / á | mindkettő á-szerű, ajakkerekítés nélkül; az а rövid á, nem a magyar *a* |
| о / о̄, у / ӯ, и / ӣ | o / ó, u / ú, i / í | mint a magyarban |
| э, е / э̄, е̄ | e / é | zárt e, illetve é |
| ы | i, illetve ə | az első szótagban hátrébb képzett i; később elmosódó, rövid hang |
| я, ю, ё, е | ja, ju, jo, je | szó elején és magánhangzó után; mássalhangzó után az előtte állót lágyítja |
| в | w | két ajakkal képzett, mint az angol *w* |
| х | h | erős, torokban képzett h, mint a *doh* végén |
| г | g | réshang (az előző zöngés párja), nem a magyar g |
| ӈ | ng (к, х előtt n) | mint az *ing* n-je; a g-t nem ejtjük külön |
| кв | kw | ajakkerekítéses k |
| нь, ть, ль | ny, ty, ly | a ль lágy l, mint a régi magyar *ly* |
| с | sz | |
| щ, illetve сь | szj | lágy sz, a lengyel *ś*-hez hasonló |
| й | j | |

Buktató: и előtt az л, н, с, т lágysága az írásból nem látszik ([EKI átírási jegyzet](https://arhiiv.eki.ee/knab/lat/kblmns.pdf)). Például нила 'négy' ejtése *nyila*. Az ilyen szavakat egyenként kell megjelölni.

## 7. Amit az ellenőrzés kiderített

1. **Hosszúságjelölés.** 22 szónál a két szólista eltér abban, hosszú-e az első magánhangzó (például кат / ка̄т 'kéz', хул / хӯл 'hal', амп / а̄мп 'kutya'). Ahol volt harmadik forrás, ahhoz igazítottam a címszót; a többi a „megjegyzés" oszlopban van. A finn Kielipankki leírása szerint a mai sajtóban is ingadozik a jelölés. A gyakorlófeladatok ezért fogadják el a választ felülvonás nélkül is.
2. **сь vagy щ.** 9 sorban (7 szó, 2 kifejezés) az egyik forrás сь-t, a másik щ-t ír (ся̄нь / ща̄нь 'anya'). Az 1979-es norma a сь; a Giella-szótár és a Wikipédián közölt köszönések elsődleges alakja щ. A Wiktionary a ма̄ньщи alakot felső-lozvai, a ма̄ньси-t szoszvai alakként adja meg. A szólistában a щ a címszó, a сь a megjegyzésben áll. Ezt el kell dönteni.
3. **Hiba a Giella-szótárban.** Az -лы végű igék címszava -ты végűként szerepel (о̄ты 'él, van' a helyes о̄лы helyett; a szótárban 5 331 ige végződik -ты-re és csak 5 -лы-re). Négy igénket érinti: о̄луӈкве, хӯлуӈкве, ӯнлуӈкве, пилуӈкве. Ezeknél a NorthEuraLex főnévi igenévi alakja a mérvadó.
4. **A két szólista nem teljesen független.** Mindkettő Rombangyejeva szótáraira megy vissza, tehát az egyezésük átvételi hibát kizár, a közös forrás hibáját nem.
5. **Rokon szavak.** 49 szónál jelöltem magyar rokon szót. Ebből 34 igazolt: 14 a korábbi forrásokból, 16 az [UraLex](https://github.com/lexibank/uralex) adatbázisból (CC BY 4.0), 4 a Wiktionary etimológiáiból (ló, nyíl, tavasz, vaj). A maradék 15 (például ház, falu, lúd, hattyú) „ellenőrizendő”, ezért a 2. leckében nem szerepel.
6. **Köszönések.** A hét kifejezés egyetlen forrásból (Wikipédia) származik.
7. **Homonimák.** ат 'öt' és 'nem'; са̄т 'hét' és 'száz'; хо̄т 'hat' és 'hol?'. A leckékben ezt külön érdemes megmutatni.

8. **Leckék ragozott alakjai.** A кол, а̄мп, са̄лы, э̄ква, ха̄п, сунсуӈкве és тэ̄ӈкве alakjai a [GiellaLT lang-mns](https://github.com/giellalt/lang-mns) ellenőrző tábláiból, a рӯпитаӈкве alakjai a Wikipédiából valók. A „Тав ёмас хум” és a „Холытан ма̄н ӯсн ат минэ̄в” mondat a *Hanti hadak*-ban latin betűs; a cirill átírás a miénk.

## 8. Kérdések szakértőnek

- A vitás hosszúságok: хо̄т / хот 'hat', хус / хӯс 'húsz', ма̄н / ман 'mi', йӣв / йив 'fa', лув / лӯв 'ló' és a szólista többi megjelölt sora.
- сь vagy щ legyen-e az alapírásmód egy szoszvai normára épülő kezdő anyagban?
- Megfelel-e a magyaros átírás tervezete, vagy inkább a finnugrisztikai átírást (χ, ŋ, ś, ə) kövessük?
- A köszönések és a mintamondatok lektorálása.

Akik a forrásokban szerzőként szerepelnek, és akiknél érdemes érdeklődni: a Szegedi Tudományegyetem Finnugor Nyelvtudományi Tanszéke (Sipőcz Katalin, Bíró Bernadett) és a HUN-REN Nyelvtudományi Kutatóközpont (Horváth Csilla, a Giella-szótár és az apPILkáció egyik készítője).

## 9. Felhasználás és hivatkozás

- Giella: „Northern Mansi – Hungarian dictionary, GiellaLT / UiT, CC BY 4.0".
- NorthEuraLex: Dellert, J. et al. (2020): *NorthEuraLex (Version 0.9)*. Language Resources and Evaluation. CC BY 4.0.
- Mindkét licenc megengedi az átvételt és az átdolgozást, ha a forrást feltüntetjük. A programban legyen „Források" oldal.
