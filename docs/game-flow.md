# In the Shadows — pilna žaidimo eiga (duomenys)

Įrašyta 2026-12-27 pagal Marius specifikaciją. Tai **tik duomenys** (`src/data/flow/`): žaidimas ir išsaugojimai nepakeisti, Shoketh įgyvendinimas laukia sprite'ų patvirtinimo.

Eiga: Miestas > zona > mini bosas > bosas > kibirkštis į Lempą > miestas atgyja > nauja zona. Zona atsirakina tik nugalėjus ankstesnės bosą. Pagrindinė užduotis viena, šalutinių kelios. Jei lygis per mažas, juosta rodo „Pasiek X lygį“ ir siūlo šalutinę.

## Zonos

| Zona | Lygiai | Atsirakina | Mini bosas | Bosas |
|---|---|---|---|---|
| Orutar (miestas) | 1–20 | nuo pradžios | — | — |
| Shoketh (šešėlių miškas) | 1–5 | nuo pradžios | kethtar | orunash |
| Umdul (užlieta kasykla) | 5–10 | po 8 užduoties | dulzigra | gradul |
| Nashum (mirusi pelkė) | 10–15 | po 14 užduoties | umgra | nashvei |
| Veinash (apverstas miestas) | 15–20 | po 21 užduoties | oruzi | shovei |

## Pagrindinės užduotys

| # | Užduotis | Kas duoda | Ką daryti | Atlygis (patirtis/auksas/daiktas) | Kur vyksta | Siūlomas lygis | Ką atrakina |
|---|---|---|---|---|---|---|---|
| 1 | Bevardis | Taroth | pakalbėk su Orume | 20 / 10 | Orutar | 1 | užduotį 2 |
| 2 | Pirmas plienas | Orume | pasiimk ginklą iš Dulkan, nugalėk 3 Shoilk prie vartų | 30 / 20 / ginklas | Shoketh | 1 | užduotį 3 |
| 3 | Tuščios lovos | Orume | apžiūrėk 3 namus | 40 / 25 | Orutar | 1 | užduotį 4 |
| 4 | Dingę medkirčiai | Orume | rask 3 žibintus Shoketh | 60 / 40 / gobtuvas | Shoketh | 2 | užduotį 5 |
| 5 | Ragai tarp šakų | Taroth | nugalėk 6 Kethzi | 70 / 50 | Shoketh | 3 | užduotį 6 |
| 6 | Gyvi sakai | Ilme | atnešk 5 sakus | 90 / 60 / 2 eliksyrai | Shoketh | 3 | užduotį 7 |
| 7 | Miško sargas | Orume | nugalėk Kethtar | 130 / 90 / laukymės raktas | Shoketh | 4 | boso laukymę ir užduotį 8 |
| 8 | Pirma kibirkštis | Ilme | nugalėk Orunash, parnešk kibirkštį | 200 / 150 / retas daiktas | Shoketh | 5 | Umdul zoną ir užduotį 9 |
| 9 | Kuo maitinasi šviesa | Ilme | iškask 6 kristalus | 150 / 120 | Umdul | 5 | užduotį 10 |
| 10 | Akmens kasėjai | Dulkan | nugalėk 8 Dultar | 180 / 140 / šarvas | Umdul | 6 | užduotį 11 ir S5 |
| 11 | Balsai šachtoje | Dulkan | įjunk 3 keltuvus | 220 / 160 | Umdul | 7 | užduotį 12 |
| 12 | Po žeme | Dulkan | nugalėk Dulzigra | 280 / 220 / batai | Umdul | 8 | užduotį 13 |
| 13 | Skęstanti šachta | Taroth | atidaryk 4 sklendes, nuleisk vandenį | 270 / 200 | Umdul | 8 | boso areną ir užduotį 14 |
| 14 | Milžino širdis | Ilme | nugalėk Gradul | 450 / 350 / epinis daiktas, sargo ženklas | Umdul | 10 | Nashum zoną ir užduotį 15 |
| 15 | Taroth tiesa | Taroth | pakalbėk su juo naktį prie vartų | 200 / 0 | Orutar | 10 | užduotį 16 |
| 16 | Kelias per pelkę | Taroth | pataisyk 3 tiltus | 450 / 300 | Nashum | 10 | užduotį 17 |
| 17 | Skenduolių giesmė | Orume | surink 4 giesmės dalis | 600 / 380 | Nashum | 11 | užduotį 18 |
| 18 | Varpas be garso | Orume | nugalėk 10 Umtar, rask varpo liežuvį | 650 / 420 / žiedas | Nashum | 12 | užduotį 19 |
| 19 | Pelkės pilvas | Ziveth | nugalėk Umgra | 800 / 550 / amuletas | Nashum | 13 | užduotį 20 |
| 20 | Netikros šviesos | Ilme | išsklaidyk 8 Nashoru | 700 / 480 | Nashum | 13 | boso areną ir užduotį 21 |
| 21 | Žynė | Orume | nugalėk Nashvei | 1400 / 900 / epinis daiktas | Nashum | 15 | Veinash zoną ir užduotį 22 |
| 22 | Apverstas miestas | Taroth | pereik vartus, paliesk kelionės plokštę | 900 / 600 | Veinash | 15 | užduotį 23 |
| 23 | Keturi prisiminimai | niekas | rask 4 prisiminimus | 1200 / 700 | Veinash | 16 | užduotį 24 |
| 24 | Sargų eilė | Taroth šešėlis | nugalėk 5 Shotar ir 5 Tarnash | 1200 / 800 | Veinash | 17 | užduotį 25 |
| 25 | Šviesos rijikas | Ilme | uždek 5 fakelus, nugalėk Oruzi | 1700 / 1100 / legendinis daiktas | Veinash | 18 | užduotį 26 |
| 26 | Lempos kambarys | Ilme | surink 3 sargų ženklus | 1200 / 900 | Veinash | 19 | užduotį 27 |
| 27 | Tavo vardas | niekas | nugalėk Shovei, grįžk į Orutar ir pasakyk Taroth savo vardą | 1500 / 2000 | Veinash | 20 | pirmo skyriaus pabaigą |

Pirmo skyriaus pabaiga (įgyvendinta): nugalėjus Shovei herojus grįžta į Orutar, pasikalba su Taroth, žaidėjas įveda savo vardą, Lempa suliepsnoja. Pratęsimo promptas – `docs/skyrius-2-promptas.md`.

## Šalutinės užduotys

| # | Užduotis | Kas duoda | Ką daryti | Atlygis | Kur | Lygis nuo | Galima po pagrindinės |
|---|---|---|---|---|---|---|---|
| S1 | Įkaitęs priekalas | Dulkan | 10 rūdos iš Shoketh uolų | 60 / 50 / atrakina gerinimą | Shoketh | 3 | 2 |
| S2 | Pavogtos dėžės | Ziveth | 3 dėžės Shoketh | 70 / 60 / prekės 10% pigiau | Shoketh | 3 | 2 |
| S3 | Vaikas be vardo | vaikas aikštėje | rask jo vardą lentelėje „ilk“ | 80 / 40 / vaikas lieka mieste | Shoketh | 4 | 4 |
| S4 | Vilkų kailiai | Ziveth | 8 kailiai | 80 / 90 | Shoketh | 4 | 5 |
| S5 | Brolio žiedas | Dulkan | iškrenta iš Dultar | 150 / 120 / nemokamas gerinimas | Umdul | 6 | 10 |
| S6 | Krabų sriuba | Ziveth | 6 kiautai | 170 / 150 / eliksyras stipresnis | Umdul | 7 | 9 |
| S7 | Aklas kasėjas | senis šachtoje | palydėk iki išėjimo | 200 / 160 / jis apsigyvena mieste | Umdul | 8 | 11 |
| S8 | Šuo prie vartų | šuo | antkaklis iš Nashum | 300 / 0 / šuo renka auksą | Nashum | 10 | 14 |
| S9 | Laiškas į niekur | Orume | nunešk laišką prie kapo | 350 / 200 | Orutar | 11 | 15 |
| S10 | Netikri pinigai | Ziveth | 10 netikrų monetų | 400 / 350 | Nashum | 12 | 20 |
| S11 | Pavogtos raidės | Orume | 12 raidžių iš Veizi | 700 / 400 | Veinash | 15 | 22 |
| S12 | Dulkan šešėlis | Dulkan | nugalėk jo šešėlį | 900 / 500 / ginklas iki +10 | Orutar | 16 | 22 |
| S13 | Senoji kalba | Orume | 11 lentelių: 3 Shoketh, 3 Umdul, 3 Nashum, 2 Veinash | 550 / 0 / po 50 patirties už kiekvieną, durys su legendiniu daiktu | Shoketh, Umdul, Nashum, Veinash | 1 | 1 |
| S14 | Skelbimų lenta | skelbimų lenta | kasdien 3 darbai: nugalėk 15, surink 8, nugalėk elitinį | 0 / 0 / atlygis pagal lygį | Shoketh | 3 | 2 |

## Priešai

1 lygio priešas: 30 gyvybių, 6 žala; gyvybės ×1.18^(lygis−1), žala ×1.12^(lygis−1), tada daugikliai. Patirtis 6+4×lygis, 4+ lygiais silpnesnis — 25%.

| Priešas | Zona | Rūšis | Lygis | Gyvybės/žala × | Elgesys | Krenta |
|---|---|---|---|---|---|---|
| Shoilk | Shoketh | normal | 1–5 | 0.8/0.8 | šešėlio vaikas, puola šuoliu | pelenai |
| Kethilk | Shoketh | normal | 1–5 | 0.6/0.8 | slepiasi lapuose, mėto kankorėžius | kankorėžis |
| Oruilk | Shoketh | normal | 1–5 | 0.4/1.6 | žiburėlis, priartėja ir sprogsta | žiežirba |
| Kethum | Shoketh | normal | 1–5 | 1.2/0.7 | sakų gleivė, skyla į dvi | sakai |
| Kethzi | Shoketh | normal | 1–5 | 1/1.1 | vilkas su šakų ragais, puola poromis | kailis |
| Kethgra | Shoketh | normal | 1–5 | 2.5/1.6 | medis žmogus, smogia į žemę | kieta mediena |
| Kethtar | Shoketh | mini-boss | 4 | —/— | trys kirčiai kirviu, po jų 2 s pavargęs | — |
| Orunash | Shoketh | boss | 5 | —/— | elnias su žibintais: įsibėgėja, mėto žibintus, nuo 50% užgesina ekraną | — |
| Dulilk | Umdul | normal | 5–10 | 1.4/0.9 | krabas, iš priekio nepažeidžiamas | kiautas |
| Shozi | Umdul | normal | 5–10 | 0.6/1 | šikšnosparnis, neria iš viršaus | sparnas |
| Dulzi | Umdul | normal | 5–10 | 1/1.3 | ežys, rieda, reikia peršokti | dyglys |
| Umzi | Umdul | normal | 5–10 | 0.7/1.2 | žuvis, iššoka iš vandens | dantis |
| Orudul | Umdul | normal | 5–10 | 0.9/1.4 | kristalas ant sienos, šaudo spinduliu | kristalo šukė |
| Dultar | Umdul | normal | 5–10 | 1.8/1.3 | suakmenėjęs kasėjas, meta kirtiklį | rūda |
| Dulzigra | Umdul | mini-boss | 8 | —/— | kirmėlė, lenda ten, kur dreba žemė | — |
| Gradul | Umdul | boss | 10 | —/— | smūgis su banga, krentantys akmenys, spindulys; nuo 50% trupa grindys | — |
| Umilk | Nashum | normal | 10–15 | 1/1 | skenduolis, sulėtina | skuduras |
| Nashzi | Nashum | normal | 10–15 | 0.6/0.8 | dėlė, siurbia gyvybes | kraujas |
| Nashilk | Nashum | normal | 10–15 | 0.8/1.2 | vaiduoklis, eina per sienas | rūkas |
| Umketh | Nashum | normal | 10–15 | 1.6/0.9 | dumblių krūmas, traukia prie savęs | dumbliai |
| Nashoru | Nashum | normal | 10–15 | 0.7/1.8 | apsimeta auksu, tada puola | netikra moneta |
| Umtar | Nashum | normal | 10–15 | 2/1.4 | sargas su ietimi ir skydu | varinė plokštelė |
| Umgra | Nashum | mini-boss | 13 | —/— | rupūžė, praryja — greitai spausk veiksmą | — |
| Nashvei | Nashum | boss | 15 | —/— | garso bangos, kviečia skenduolius; nuo 50% 3 kopijos, tikroji turi šešėlį | — |
| Shotar | Veinash | normal | 15–20 | 1.6/1.4 | blokuoja ir atsako smūgiu | juodas plienas |
| Tarnash | Veinash | normal | 15–20 | 0.9/1.4 | šaudo iš lanko | templė |
| Veizi | Veinash | normal | 15–20 | 0.6/0.9 | kandis, 5 s pavagia gebėjimą | raidė |
| Shonash | Veinash | normal | 15–20 | 1/1.8 | nematomas, matosi akys ir pėdsakai | šešėlio gija |
| Veigra | Veinash | normal | 15–20 | 2.2/1.7 | statula, juda tik kai nusisuki | marmuras |
| Nashgra | Veinash | normal | 15–20 | 3/1.6 | žuvęs skyla į du Shoilk | siūlas |
| Oruzi | Veinash | mini-boss | 18 | —/— | gesina fakelus, pažeidžiamas, kol dega bent vienas | — |
| Shovei | Veinash | boss | 20 | —/— | tavo šešėlis, 3 fazės: tavo gebėjimai, buvusių bosų šešėliai, greitas puolimas su dialogais | — |

## Patikra (neįstringa)

- `validateFlow()` testuose: kiekvienos užduoties taikinys yra jau atrakintoje zonoje; zonų atrakinimas eina per ankstesnės zonos bosą (8→Umdul, 14→Nashum, 21→Veinash); priešų lygiai zonų ribose; šalutinės atsiranda tik kai jų zona atrakinta.
- Prieš 8 užduotį: vien pagrindinė grandinė duoda ~4 lygį, su šalutinėmis ~5 (siūlomas 5). Likusią dalį užpildo medžioklė — tam ir yra „Pasiek X lygį“ juosta.
- Prieš 14 užduotį: vien pagrindinė grandinė duoda ~7 lygį, su šalutinėmis ~8 (siūlomas 10). Likusią dalį užpildo medžioklė — tam ir yra „Pasiek X lygį“ juosta.
- Prieš 21 užduotį: vien pagrindinė grandinė duoda ~11 lygį, su šalutinėmis ~13 (siūlomas 15). Likusią dalį užpildo medžioklė — tam ir yra „Pasiek X lygį“ juosta.
- Prieš 27 užduotį: vien pagrindinė grandinė duoda ~16 lygį, su šalutinėmis ~17 (siūlomas 20). Likusią dalį užpildo medžioklė — tam ir yra „Pasiek X lygį“ juosta.

## Neaiškumai, kuriuos reikia nuspręsti prieš įgyvendinant

- Bosų ir mini bosų gyvybių/žalos daugikliai nenurodyti (duomenyse `null`) — senas 8×/20× neperkeltas, nes nauja eiga pakeičia seną sąrašą.
- Siūlomi lygiai pagrindinėms užduotims išvesti iš zonų/bosų lygių, ne Marius skaičiai.
- 26 užduotis: ar Gradul širdyje rastas sargo ženklas įskaičiuojamas į 3, ar Veinash reikia rasti dar 3? Duomenyse kol kas 3 Veinash.
- S12 Dulkan šešėlis nėra priešų sąraše — jo statistika ir vieta (kol kas Orutar) nenurodyta.
- S9 kapas ir S7 palydėjimas: vieta duomenyse Orutar/Umdul pagal prasmę.
- S14 kasdieniai darbai turi mastelį pagal dabartinę zoną; duomenyse taikiniai įrašyti Shoketh kaip pradinis variantas.
