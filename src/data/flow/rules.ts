// Flow rules (Marius, 2026-12-27), as data for the future implementation.
export const FLOW_RULES = {
  loop: 'Miestas > zona > mini bosas > bosas > kibirkštis į Lempą > miestas atgyja > nauja zona.',
  zoneUnlock: 'Kiekviena zona atsirakina tik nugalėjus ankstesnės bosą.',
  mainQuestCount: 'Pagrindinė užduotis visada viena, šalutinių gali būti kelios.',
  levelGate: 'Jei lygis per mažas, juostoje rašyk „Pasiek X lygį“ ir siūlyk šalutinę.',
  targetReachable: 'Užduoties priešas ar daiktas visada yra jau atrakintoje vietoje.',
  preKills: 'Priešai, nugalėti prieš paimant užduotį, neįskaičiuojami. Surinkti daiktai įskaičiuojami.',
  questItemDrop: 'Užduoties daiktas iškrenta ne rečiau kaip kas trečią kartą.',
  questItemSafe: 'Užduočių daiktų negalima parduoti ar prarasti.',
  claim: 'Įvykdytą užduotį atsiimu paspaudęs juostą viršuje, tada rodo kitą.',
  cityRevives: 'Kas ką mokėjo ir kas grįžo, matosi mieste ir dialoguose.',
  bossRepeat: 'Mini boso ir boso kovą galima kartoti, bet užduoties atlygis tik vieną kartą.',
} as const;
export const LEVEL_GATE_TEXT = (level: number): string => `Pasiek ${level} lygį`;
