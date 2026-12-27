export const HERO_NAME_MIN = 2;
export const HERO_NAME_MAX = 16;

export type HeroNameResult =
  | { readonly ok: true; readonly name: string }
  | { readonly ok: false; readonly reason: string };

export const parseHeroName = (raw: string): HeroNameResult => {
  const name = raw.normalize('NFC').replace(/\s+/g, ' ').trim();
  const length = [...name].length;
  if (length < HERO_NAME_MIN) return { ok: false, reason: `Vardas per trumpas — bent ${HERO_NAME_MIN} raidės.` };
  if (length > HERO_NAME_MAX) return { ok: false, reason: `Vardas per ilgas — iki ${HERO_NAME_MAX} ženklų.` };
  if (!/^\p{L}[\p{L}\p{M}' -]*$/u.test(name)) return { ok: false, reason: 'Varde gali būti tik raidės, tarpas ir brūkšnelis.' };
  return { ok: true, name };
};

export const loadHeroName = (raw: string | null): string => {
  const result = parseHeroName(raw ?? '');
  return result.ok ? result.name : '';
};
