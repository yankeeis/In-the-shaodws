# Kova: parry ir finišavimas (dar neįdėta į žaidimą)

Sutarta 2026-12-31.

## Sprendimai
- Parry tik prieš bosus.
- Po sėkmingo parry SMŪGIS daro finišavimą: assassinas praskrenda už boso su raudonu pėdsaku, pritūpia nugara ir ant boso blyksteli nedidelis raudonas kryžminis pjūvis.
- Marius dar nori: dvigubo šuolio ir 3 smūgių combo. Dash žaidime lieka koks yra.

## Lankininkas ir magas
- Tik kai kurie bosai turi šaudymo ataką (pvz. ugnies kamuolį). Ją parry atmuša atgal į bosą.
- Siūlyta, dar nepatvirtinta: atmušamas kamuolys auksinis, neatmušamas raudonas; po 3 atmuštų bosas apsvaigsta.

## Demo
Privatus, tik Mariui: https://claude.ai/artifact/DG8V8bqtRnqjeoUR3TxyzR
Jame yra visi nauji assassino kadrai (data URI): atk2, atk3, parry, roll, fin.

## Demo reikšmės
- Parry langas 0,42 s, animacija 0,5 s, laukimas 0,5 s.
- Boso užsimojimas 1 s; žiedas pagelsta ir rodo „DABAR!“ likus 0,34 s.
- Raudona „!“ neatmušama.
- Po parry bosas apsvaigęs 1,8 s.
- Finišavimas 1,3 s, žala krenta 0,82 s.

## Kur dėti
`src/scenes/boss-scene.ts`: kova jau tik rankinė, yra `windup` būsena, „!“ ženklas, `tryDodge`, `tryJump`, `hurtHero`.

## Failai
- `docs/kova/demo.html`: visas demo, atsidaro naršyklėje.
- `docs/kova/*.png`: kadrų juostos. Kadro dydis 160×96, `fin.png` 200×96 (7 kadrai). atk2 4, atk3 6, parry 3, roll 6 kadrai.
