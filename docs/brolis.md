# 3 žingsnis: Dulkan brolis

Aptarta su Mariumi. Prieš pradedant dar kartą patvirtink, ar daryti su runomis (siūlyta pirma be runų).

## Istorija
1. Dulkan paprašo surasti brolį, dingusį šachtoje (Umdul).
2. Pakeliui daiktai ir rašteliai: akmuo jį apima vis labiau.
3. Randi gyvą, pusiau akmeninį. Atpažįsta tik kartais.
4. Pasirinkimas:
   - **Gelbėti:** surinkti gijimo dalis trijose vietose. Grįžta į Orutar luošas, prekiauja rūda ir akmens eliksyru (trumpam daug šarvų). Dulkan pigiau tobulina.
   - **Palikti:** užmiega akmenyje. Grįžta kaip šešėlis ir parduoda runas (viena savybė daikte, viena runa daiktui). Dulkan pyksta, kol sužino apie šešėlį.

Abu keliai duoda naudos. Rūdos kiekį per dieną riboti, kad kasimas neprarastų prasmės.

## Namas
Jau stovi Orutare (`x: 780`), vaizdas `brother-house-abandoned.png`. Po pasirinkimo keisti į `brother-house-shade.png` (palikus) arba `brother-house-home.png` (išgelbėjus) ir padaryti spaudžiamą. Brolis gyvena tame name.

## Brolio piešinys
`docs/art/brolis.png`: 2 eilės po 6 kadrus, baltas ar permatomas fonas, reikia įkirpti (žmogus apie tokio dydžio kaip Taroth, lapas 112x72).
- 1 eilė: pusiau akmeninis. 2 kadras visas akmeninis, animacijoje jo nenaudoti, tik suakmenėjimo akimirkai.
- 2 eilė: išgydytas su ramentu.
Šešėlį daryti kode iš to paties piešinio (`src/scenes/shadow-fx.ts`).

## Idėjos vėliau
- Setai kitiems mini bosams (`src/game/sets.ts`, pirmas nugalėjimas garantuotai šalmas).
- Mana: nuspręsta nedaryti.
