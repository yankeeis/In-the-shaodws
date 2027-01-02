export type UmbrakhFate = 'stayed' | 'gone';

export const parseUmbrakhFate = (raw: string | null): UmbrakhFate | null => (raw === 'stayed' || raw === 'gone' ? raw : null);

export const UMBRAKH_PLEA = 'Neturiu kur eiti. Leisk man tai atidirbti.';

export const UMBRAKH_FATE_OPTIONS: readonly { readonly fate: UmbrakhFate; readonly label: string; readonly note: string; readonly reply: string }[] = [
  { fate: 'stayed', label: 'Leisti grįžti į kaimą', note: 'Jis taps amuletų meistru.', reply: 'Atėmiau jiems šešėlius. Dabar juos saugosiu.' },
  { fate: 'gone', label: 'Neleisti', note: 'Jis mirs.', reply: 'Ačiū. Dabar galiu grįžti į šešėlių pasaulį ir vesti savo kariuomenę.' },
];
