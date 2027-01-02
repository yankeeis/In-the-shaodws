# In the Shadows: taisyklės kitam pokalbiui

Lietuviškas tamsus pikselinis RPG telefono naršyklei (Phaser + TypeScript + Vite). Autorius Marius.

## Kaip dirbti su Mariumi
- Kalbėk lietuviškai, trumpai, be techninių žodžių. Jis skaito iš telefono.
- Prieš keisdamas kodą pasakyk, ką suprantai ir ką darysi, ir palauk patvirtinimo.
- Siūlydamas sprendimą visada pasakyk minusą.
- Sakyk „atnaujinau žaidimą“, ne „publikavau“.
- Kode nerašyk savo komentarų. Jei liko, primink, kai jis prašo commit žinutės.
- Prieš naudodamas bibliotekos API pasitikrink dabartinę dokumentaciją ar kodą.
- Naujų piešinių nedaryk be reikalo: duok anglišką promptą ir pavyzdinį spraitą, jis nupieš su kitu AI.

## Kodas
- TypeScript strict, be `any`, be default eksportų. Grynos taisyklės `src/game/`, pagrindinė scena `src/scenes/step-a-scene.ts`.
- Seni išsaugojimai turi veikti. Raktai prasideda `in-the-shadows-step-a-v1`.
- Po kiekvieno pakeitimo `public/sw.js` padidink `its-vNN`.
- Naują paveikslą, kurį krauna žaidimas, įrašyk į `tools/embed/assets.json`, kitaip jo puslapyje nebus.

## Tikrinimas
- `npx tsc --noEmit -p .` ir `npx vitest run`.
- Žaidime: `npx vite --port 5191`, scenarijai `tools/play/*.mjs` (leisti iš atskiro katalogo, ten dedamos nuotraukos). Boso vartus reikia atidaryti `contextAction()` arba tarpu.

## Kėlimas
1. `git fetch origin main`, patikrink, ar kitas pokalbis nieko neįkėlė. Įkelk į `main` (`git push origin HEAD:main`). `node_modules` nekelk.
2. `bash tools/embed/build.sh <naujas katalogas /home/claude/playNN> 5197`, turi būti `SMOKE OK`.
3. Claude puslapis: https://claude.ai/artifact/69mnEXyqX29MTG871R4LEg (pavadinimas „In the Shadows“, viešas, todėl `shared_live: "public"`). Perskaityk `index.html`, įkelk pasikeitusius failus, senus pašalink.

## Kur sustota (2027-01-01)
Pabandymui įdėtas samurajus (`samurai_*.png`, 192x128) vietoj asasino. Visi judesiai ir trys įgūdžiai samurajaus. Efektai tamsėja, kai herojus bevardis (`paintHero`, `*_dark.png`). Daiktai – katanos (`katana-*.png`, `unique-*-samurai.png`); durklų ikonos paliktos būsimam asasinui. Ankstesnis herojus: `assassin_tall_*.png` (jei Mariui nepatiks).
Aukštas asasinas pilku apsiaustu (2027-01-01): žaidimas krauna `assassin_tall_*.png` (160x104), meniu – `assassin_idle.png` ir `assassin_run.png` (112x72). Durklo švytėjimas: `src/scenes/dagger-glow.ts`, ašmenų vietos `src/game/dagger-blade.ts` (pakeitus piešinį jas atnaujinti). Senesni herojai yra git istorijoje.
Planas: `docs/skyrius-1-planas.md`. 1–3 žingsniai padaryti (brolis: `src/game/brother-quest.ts`, be runų).
Lankininkas ir magas užrakinti (Mariaus noru), progresas netrinamas.
Kova iš `docs/kova.md` įdėta (2027-01-01): combo kadrai, dvigubas šuolis, parry (puolimo mygtukas virsta skydu / F), finišavimas; `src/game/combat.ts`. Tarren bangų ir kitų šūvių atmušti negalima. Toliau laukti Mariaus pastabų.
Kethtar perdarytas (`src/game/kethtar.ts`, paveikslai `kethtar_*.png`). Testui įjungta `KETHTAR_TEST_ENDLESS_HP = true`: kovoje gyvybės nesibaigia nei herojui, nei bosui; Mariui pasakius, kad išbandė, išjungti.
Platformos Shoketh miške (`src/game/platforms.ts`, `platform-1..6.png`, skrynios `-perch-chests`). Mariui patikus, tą patį daryti kitose lokacijose.
Slaptas bosas Morvena (`src/game/morvena.ts`, `src/scenes/morvena-fight.ts`, `morvena_*.png`): po Nashvei (jos sesuo, `MORVENA_LINES`, laiškas `-moth-letter`) bokštas prie x 2790, viršuje portalas. Amuletas `-moth-heart`. Kol kas (Mariaus prašymu) bosas po pergalės nedingsta: `beaten: () => false`; vėliau grąžinti `this.hasMothHeart()`. Testui `MORVENA_TEST_ENDLESS_HP = true` (tik herojaus gyvybės nesibaigia); Mariui išbandžius išjungti.
Netikrinta: ar bosai su naujais talentais ir setu ne per lengvi.
Meniu (2027-01-01): herojus „Šešėlis“, be klasių kortelių (`src/ui/menu-art.ts`, `public/assets/menu/path-*.webp`). Iki Kethtar herojus juodas siluetas (`paintHero` su `shadow`), nugalėjus renkasi kelią (`src/ui/path-choice.ts`, `src/game/hero-path.ts`); atviras tik samurajus. CSS paveikslai matomi tik surinktame puslapyje, ne `vite` režime. Kol `KETHTAR_TEST_ENDLESS_HP = true`, naujame žaidime Kethtar nenumirs ir pasirinkimas neatsiras. Aptariama: istoriją keisti taip, kad žmonės netenka šešėlių, ne vardų (nieko nekeista).
Umbrakh (2027-01-01): paskutinis bosas vietoj Shovei (vidinis `kind` liko `shovei`). Taisyklės `src/game/umbrakh.ts`, kova `src/scenes/umbrakh-fight.ts`, paveikslai `stage1/umbrakh_*.webp`. Trys fazės, kapo nėra. Mariaus noru (nepadaryta): po pergalės jis grįžta į miestą amuletų prekeiviu, o kalvis daro tik ginklus ir šarvus; prieš darant sutarti, ką parduoda ir kaip atrodo. Istorijos keitimas (šešėliai vietoj vardų) dar nedarytas.
Savybės vietoj talentų (2027-01-01): `src/game/stats.ts` (Jėga, Vikrumas, Protas, Ištvermė; 2 taškai už lygį), išsaugoma `-stats`. Už talentus išleistas auksas grąžinamas. Katanos įgūdžiai stiprėja tik nuo Jėgos. `talents.ts` lentelės nebenaudojamos žaidime. Toliau: lankas kaip antras to paties herojaus ginklas (įgūdžiai nuo Vikrumo, reikės ~10–12 piešinių), po to magija (Protas). Bosų sunkumas po pakeitimo nederintas.
Šešėlių istorija (2027-01-01): visas planas `docs/siuzetas.md` (`docs/dialogai-1-skyrius.md` pasenęs). Padaryta: įžanga ir 1 dalis (pradžia, Shoketh): mieste Taroth ir Dulkan, Orume grįžta po Orunash, Ilme po Gradul, trys namų langai užsidega grįžtant žmonėms (`src/game/town-lights.ts`), kol herojus šešėlis (`path === null`), mirtis aukso neatima. Neperrašyta: Umdul–Veinash dialogai, pabaiga, vardo įvedimas, Veitar, 2 skyrius. Ziveth grįžta po Nashvei, iki tol eliksyrus parduoda Dulkan (mygtukas kalvėje).
1 skyriaus pokalbiai perrašyti iki galo (2027-01-01); `KETHTAR_TEST_ENDLESS_HP = false`. Morvenos bandymo režimas tebeįjungtas. Neperrašyta: Veitar, 2 skyrius, Morvenos ir brolio tekstai.
Lankas (2027-01-01): Dulkan parduoda nuo pradžių (`src/game/bow.ts`, 100 aukso, `-bow`), ginklas keičiamas herojaus lange. Su lanku heroKind 'archer', paveikslai `bow_*.png` (karpyti iš Mariaus lapų), žala nuo Vikrumo. Bosai su lanku neišbandyti.
Umbrakh likimas (2027-01-02): po pergalės jis klūpo arenoje, žaidėjas renkasi (`src/game/umbrakh-fate.ts`, `src/ui/umbrakh-choice.ts`, `-umbrakh`). „Leisti“ – mieste atsiranda amuletų meistras (`meistras_idle.png`), dar nieko neparduoda. Seni išsaugojimai pasirenka sugrįžę į areną. Nauji NPC, priešai, trijų planų fonai ir bosų piešiniai įdėti.
