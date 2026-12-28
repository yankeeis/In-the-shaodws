export interface ControlRow { readonly keys: readonly string[]; readonly action: string }

export const KEYBOARD_CONTROLS: readonly ControlRow[] = [
  { keys: ['A', 'D', '←', '→'], action: 'Eiti' },
  { keys: ['A A', 'D D'], action: 'Išsisukti: dukart greitai ta pati kryptis' },
  { keys: ['W', '↑'], action: 'Šokti' },
  { keys: ['Tarpas', 'Pelė', 'J'], action: 'Pulti, kalbėti, kasti, paimti' },
  { keys: ['Tarpas', 'Enter'], action: 'Pokalbis: toliau' },
  { keys: ['Esc'], action: 'Uždaryti langą' },
  { keys: ['Laikyti tarpą'], action: 'Stiprus smūgis: palaikyk, kol sužimba, ir paleisk. Kiekviena klasė turi savo' },
  { keys: ['1', '2', '3'], action: 'Skilai' },
  { keys: ['E'], action: 'Šešėlio skilas' },
  { keys: ['Q'], action: 'Eliksyras' },
];

export const TOUCH_CONTROLS: readonly ControlRow[] = [
  { keys: ['◀', '▶'], action: 'Eiti' },
  { keys: ['◀ ◀', '▶ ▶'], action: 'Išsisukti: dukart greitai bakstelėk' },
  { keys: ['▲'], action: 'Šokti' },
  { keys: ['Didysis mygtukas'], action: 'Pulti, kalbėti, kasti, paimti' },
  { keys: ['Pokalbis'], action: 'Bakstelėk bet kur ant jo – eis toliau' },
  { keys: ['Laikyti didįjį'], action: 'Stiprus smūgis: palaikyk, kol sužimba, ir paleisk. Kiekviena klasė turi savo' },
  { keys: ['Violetinis'], action: 'Šešėlio skilas' },
  { keys: ['Buteliukas'], action: 'Eliksyras' },
];

export const usesKeyboard = (): boolean => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export const buildControlsGuide = (): HTMLElement => {
  const section = document.createElement('section');
  section.className = 'controls-guide';
  const title = document.createElement('h3');
  title.textContent = 'Valdymas';
  const list = document.createElement('dl');
  for (const row of usesKeyboard() ? KEYBOARD_CONTROLS : TOUCH_CONTROLS) {
    const keys = document.createElement('dt');
    for (const key of row.keys) {
      const cap = document.createElement('kbd');
      cap.textContent = key;
      keys.append(cap);
    }
    const action = document.createElement('dd');
    action.textContent = row.action;
    list.append(keys, action);
  }
  section.append(title, list);
  return section;
};
