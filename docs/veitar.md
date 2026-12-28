# Veitar: vardo pirkėjas

Planas kitam pokalbiui ar modeliui. Daryk po vieną dalį, parodyk Mariui, tik tada kitą.

## Taisyklės, kurių laikytis visada

- Su Mariumi kalbėk lietuviškai, trumpai, be techninių žodžių. Pirma pasakyk, ką keisi, ir palauk „gerai“. Visada pasakyk minusą.
- Kode nerašyk savo komentarų. TypeScript strict, be `any`.
- Seni išsaugojimai turi veikti: trūkstamas ar sugadintas raktas reiškia „nieko neparduota“.
- Naujų piešinių nedaryk be reikalo. Jei reikia, duok Mariui angliską promptą, jis nupieš su kitu AI (pavyzdys ir tinklelis: `scripts/build-archer-draw.py`, `scripts/build-gemini-sprites.py`).
- Pakeitus failus, `public/sw.js` padidink `its-vNN`.

## Siužetas

Veitar yra **Taroth, vartų sargo, šešėlis**. Vardas pats tai pasako: *vei* – vardas, *tar* – sargas (`LANGUAGE`, `src/data/story.ts`). Tą naktį, kai užgeso Lempa, Taroth kažką įleido nepaklausęs vardo. Iš kaltės jo šešėlis nuo tada klausia visų vardų ir nieko nebegrąžina. Pats Taroth to nežino.

Jau pasėta:

- Pirma žaidimo frazė: „Kas nori įeiti, pirmiausia pasako savo vardą.“
- Užduotis „Sargų eilė“ (Veinash) duoda **„Taroth šešėlis“**: „Mes stovėjom iki galo. Tu ne.“
- Ilme yra herojaus sesuo, todėl atpažįsta jo balsą ir be vardo.

Neatskleisk: vardus iš tikrųjų pirko **Ziveth**. Tai 2 skyriaus paslaptis (`docs/skyrius-2-planas.md`). Leidžiama tik užuomina: „Aš tik rinkau. Pirko kita.“

## Laikas

Herojus vardą gauna tik 1 skyriaus gale (`NAME_STAGE`). Iki tol parduoti nėra ko: Veitar stovi tolumoje ir sako „Tu dar neturi ko parduoti.“ Prekyba prasideda, kai `heroName !== ''` ir `questStage > NAME_STAGE`.

## 1 dalis: Veitar ir raidės

**Pasiūlymai** (iki 4, po vieną kartą kiekvienas):

| Pasiūlymas | Galia |
|---|---|
| Ašmenys | +15 % žalos |
| Kraujas | +20 % gyvybių |
| Žingsnis | +10 % judėjimo greičio |
| Tyla | −15 % skilų laukimo |

Vardas gali būti 2–16 raidžių, todėl skaičiuok dalimis: pasiūlymų yra `min(4, raidžių skaičius)`, ir pardavus visus neturi likti nė vienos raidės. Pirmoji raidė dingsta paskutinė. Tarpų ir brūkšnelių neskaičiuok.

**Kaip matosi:** vietoj parduotos raidės rodomas `_`, pavyzdžiui „Mar_us“. Visur, kur naudojamas `heroName`: herojaus lange, `{VARDAS}` pokalbiuose, `namedGreeting`, šešėlio pokalbyje. Tikrasis vardas lieka išsaugotas, `_` tik rodomas.

**Kaina, augant parduotai daliai:**

- iki pusės: parduotuvė ir kalvis 10 % brangesni
- pusė ir daugiau: laužas atstato tik pusę gyvybių, `namedGreeting` nebenaudojamas
- viskas parduota (Bevardis): Orutar vartai uždaryti, laužas neveikia, žuvus tavo šešėlis aukso nebesaugo ir auksas dingsta

**Atkovoti galima dviem būdais:** kova su Veitar (raidė grįžta, galia dingsta) arba per žmones (atlikta to žmogaus šalutinė užduotis, jis vieną kartą ištaria vardą, raidė grįžta, galia lieka). Mainų nėra, Marius jų nenorėjo.

**Kur kode:**

- naujas `src/game/name-letters.ts`: grynos funkcijos (parduoti, rodyti vardą, kaina, galios, nuskaityti išsaugojimą) ir `tests/name-letters.test.ts`
- naujas `src/ui/veitar-panel.ts` pagal `src/ui/shadows-panel.ts` pavyzdį
- galias pridėk prie `effects()` (`TalentEffects` laukai `damagePct`, `moveSpeedPct`, `skillCooldownPct`), gyvybes prie `heroMaxHp()`
- išsaugojimo raktas `-letters` metode `save()`, nuskaitymas `create()` pradžioje prie `heroName`
- veikėją dėk į `NPCS` (`src/data/dialogues.ts`), vieta 2 skyriuje už Veikai vartų, Druskos krante, saugiai nuo priešų ir vartų. Kol nėra savo piešinio, naudok Taroth kadrus, užpiltus šešėliu (`HeroDouble` ir `RareOutline` pavyzdžiai `src/scenes/shadow-fx.ts`)

**Baigta, kai:** 2, 6 ir 16 raidžių vardai išparduodami iki galo, perkrovus viskas išlieka, senas išsaugojimas nepasikeičia, galios matosi herojaus lange.

## 2 dalis: užduotis „Kas stovi prie vartų“

Prasideda pardavus paskutinę raidę. Laikyk ją atskirai nuo pagrindinės `QUESTS` eilės (savas raktas `-veitar`), kad nesustabdytų 2 skyriaus.

1. **Uždaryti vartai.** Taroth: „Vardas? Ne? Tada eik.“ Ta pati eilutė kaip pačią pirmą dieną.
2. **Ilme** įleidžia: „Balsą pažįstu. Vardo... ne. Naktį prie vartų girdžiu du Taroth.“
3. **Orume lentelė:** išbraukyti vardai. Braukta ietimi, ne peiliu.
4. **Naktis.** Taroth miega stovėdamas, jo šešėlis atsiskiria ir išeina pro vartus. Seki jį iki Pelenų tako.
5. **Bosas Veitar** (3 dalis).
6. **Pasirinkimas pas Taroth.** Pasakai tiesą: jis palieka vartus ir atiduoda ietį (unikalus kiekvienos klasės ginklas). Nutyli: jis lieka, tu gauni visą vardą, jo sveikinimas pasikeičia.

Abiem atvejais grįžta visos raidės ir dingsta visos galios. Įstrigti negalima: be raidžių į Orutar įleidžia Ilme.

## 3 dalis: bosas Veitar

Pavyzdys: Orunash (`updateOrunash` ir `src/game/bosses.ts`). Seka aiški, kiekvienam smūgiui kitas atsakymas, tada nuovargis.

- **Ieties dūris:** ilga linija ant žemės. Šok atgal arba išsisuk.
- **„Vardas?“:** sustoja, pakelia delną, 1 s. Jei tuo metu puoli, atmuša. Reikia nustoti pulti.
- **Raidžių banga:** žeme bėga tavo raidės. Pašok.
- **Nuovargis:** žala didesnė, kiekvienas nuovargis išmuša vieną raidę, ji grįžta į vardą viršuje.
- **Nuo 50 %:** naudoja galias, kurias tau pardavė, pavyzdžiui „Žingsnis“ jį pagreitina.

Mirdamas: „Aš tik rinkau. Pirko kita.“

Auto kol kas leidžiamas su visais bosais; užbaigus žaidimą bosus įrašyti į `MANUAL_BOSSES` (`src/game/trophies.ts`). Naują bosą registruok visur, kur registruotas `tarren` (`grep -rn "tarren" src`). Prie boso turi stovėti vartai: jie atsiranda patys iš `BOSS_LOCATIONS`.

Sunkumas: `tools/play/human-bot.mjs` rodo, kiek kartų iš 5 laimi klystantis žaidėjas. Tikslas numatytam lygiui yra 2–4 iš 5. Stovintis žaidėjas turi pralaimėti.

## Kur kas yra kode

| Kas | Kur |
|---|---|
| Pagrindinė scena | `src/scenes/step-a-scene.ts` |
| Pokalbiai | `playLines(eilutės, vardas)`, eilutėje `Kalbėtojas\|tekstas` |
| Veiksmo mygtukas | `contextKind()` ir `contextAction()` |
| Laužas | `restAtCampfire()` |
| Parduotuvė ir kalvis | `src/game/ziveth-shop.ts`, `renderSmithPanel()` |
| Žūtis ir tavo šešėlis | `hurtHero()`, `src/game/own-shadow.ts` |
| Boso kalba kovoje | `bossSay(tekstas)` |
| Vartai prie bosų | `src/game/boss-arena.ts`, `nearestGate()` |
| Laikomi smūgiai | `releaseAttack()`, `src/game/skills.ts` |
| Skyriai ir testiniai taškai | `src/game/checkpoints.ts` |

Išsaugojimai: `localStorage`, raktai prasideda `in-the-shadows-step-a-v1`, sinchronizuojami su Claude paskyra per `src/game/cloud-save.ts`. Naujas raktas su šituo priešdėliu sinchronizuosis pats.

## Tikrinimas

```
npm ci
npx tsc --noEmit
npm test
npx vite --port 5191 --strictPort
```

Kitame lange, kai serveris veikia (reikia Playwright ir Chrome, kelius galima nurodyti `PLAYWRIGHT` ir `CHROME`):

```
mkdir -p tools/.shots && cd tools/.shots
node ../play/gates.mjs
node ../play/held-attacks.mjs
node ../play/dialogue.mjs
node ../play/shadow-talk.mjs
node ../play/own-shadow.mjs
node ../play/orunash-retry.mjs
node ../play/human-bot.mjs assassin
```

`tools/play/lib.mjs` funkcija `boot()` paleidžia žaidimą su norimu lygiu, užduotimi ir išsaugojimu. Naršyklėje scena yra `window.S`.

## Kėlimas

1. `git push` į `main`.
2. `bash tools/embed/build.sh /tmp/shadows-page` sudeda žaidimą į maždaug 10 failų, juos patikrina ir parodo jų sha256.
3. Žaidimas gyvena Claude puslapyje `29b73d73-932e-444a-8fce-3c75fddd66bd`. Pasižiūrėk jo failų sąrašą, įkelk tik tuos, kurių sha256 skiriasi, o senus `main-*` ir `lt-*` pašalink. Paskyros saugojimo teisių (`db`, `user`, `ui`) neliesk.
4. Mariui sakyk „atnaujinau“.

Naują paveikslėlį, kuris nėra aplankuose `heroes`, `skills`, `fx`, `zones`, `stage1`, `interactives`, `boss-graves`, `item-icons` ar `menu`, reikia įrašyti į `tools/embed/assets.json`.

## Kas liko be Veitar

- 2 skyriaus tęsinys (`docs/skyrius-2-planas.md`), kitas bosas Kaigra
- Kethzi ir Kethgra smūgiai, nuo kurių būtina išsisukti
- mažieji bosai (Kethtar, Dulzigra, Umgra) miršta per 4–9 s
- 320 px pločio ekrane dešinieji mygtukai šiek tiek netelpa

## Pakeista po pirmos peržiūros

- Sekamas šešėlis vadinasi „???“, tik pasivijus paaiškėja, kad jo rankose Taroth ietis.
- Nutylėjus lieka pusė vienos pasirinktos galios visam laikui (`kept`).
- Jei raidę grąžino žmonės ir visos galios jau parduotos, likusį vardą galima atiduoti už auksą, kitaip užduotis neprasidėtų.
- 1 skyriuje, nuo užduoties „Kelias per pelkę“, Veitar vieną kartą be žodžių pasirodo naktį (`updateSighting`), o per pirmą prekybą tai prisimena.
