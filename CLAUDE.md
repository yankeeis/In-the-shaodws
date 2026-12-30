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

## Kur sustota (2026-12-29)
Planas: `docs/skyrius-1-planas.md`. 1 ir 2 žingsniai padaryti. Toliau 3 žingsnis, Dulkan brolis: `docs/brolis.md`.
Netikrinta: ar bosai su naujais talentais ir setu ne per lengvi.
Kova (parry tik bosams, finišavimas): `docs/kova.md`, dar neįdėta.
