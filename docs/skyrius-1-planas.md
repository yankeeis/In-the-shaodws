# 1 skyrius: ilgesnis ir įdomesnis

Daryk po vieną žingsnį, parodyk Mariui, tik tada kitą. Taisyklės, tikrinimas ir kėlimas aprašyti `docs/veitar.md`.

1. **Padaryta:** Auto su visais bosais (`MANUAL_BOSSES`, `src/game/trophies.ts`, pabaigoje surašyti bosus atgal) ir trofėjai pas kalvį. Dulkan už auksą parduoda tik iki 4 pakopos, epiniai ir legendiniai kalami iš trofėjų. Duloru (2 skyrius) parduoda viską.
2. **Padaryta:** Kethtar kirvis įstringa žemėje (`kethtar_stuck.png`), tada pulti. Miško sargo setas (`src/game/sets.ts`).

Taip pat padaryta: talentai iki 25 rango už auksą su savybėmis (`src/game/talents.ts`), slinkimas langeliuose. Netikrinta: ar bosai su naujais talentais ne per lengvi.
3. **Istorija:** Dulkan brolis šachtoje gyvas, bet akmenėja. Gelbėti ar išlaisvinti.
4. **Orutar atgyja:** po kiekvieno didelio boso užsidega langas, grįžta žmogus, atsiranda užduotis.
5. **Kiti bosai**, kiekvienam viena mintis: Dulzigra lenda iš po žemių; Gradul pirma sudaužyti akmenis, tada matosi širdis; Umgra praryja, išsikapstai iš vidaus; Nashvei turi tris kopijas, tikroji su atspindžiu; Oruzi ėda šviesą, turi degti fakelai; Shovei kovoja tavo smūgiais. Orunash jau perdarytas.
6. **Šalutinės:** vietoj 18 vienodų palikti 6 medžioklės ir sukurti 6–8 istorijas.

Pavyzdys, kaip daryti bosą: `updateOrunash` ir `updateVeitar`. Sunkumą derinti pabaigoje, be Auto.
