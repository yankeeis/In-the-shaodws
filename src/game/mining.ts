export type ContextKind = 'talk' | 'mine' | 'attack';

// Mining wins over attacking unless an enemy is right on top of the hero,
// so archer/mage never shoot while the pickaxe context is active.
export const resolveContextAction = (
  nearNpc: boolean,
  nearOre: boolean,
  nearestEnemyDistance: number | null,
): ContextKind => {
  if (nearestEnemyDistance !== null && nearestEnemyDistance < 80) return 'attack';
  if (nearNpc) return 'talk';
  if (nearOre && (nearestEnemyDistance === null || nearestEnemyDistance >= 80)) return 'mine';
  return 'attack';
};

// 0 = intact, 1 = first cracks, 2 = badly cracked (one hit left).
export const crackStage = (hp: number, maxHp: number): 0 | 1 | 2 => {
  if (hp >= maxHp) return 0;
  return hp <= 1 ? 2 : 1;
};

export const MINE_SWING_MS = 480;
export const MINE_IMPACT_T = 0.55;

// Pickaxe rotation over one swing. The sprite points up with the grip at the
// bottom, so a negative angle (times facing) raises it behind the head and a
// positive angle drives the head down onto the ore in front of the hero.
export const pickaxeAngle = (t: number, facing: number): number => {
  const clamped = Math.max(0, Math.min(1, t));
  const rest = -0.5;
  const raised = -1.9;
  const struck = 0.95;
  let angle: number;
  if (clamped < 0.35) {
    const k = clamped / 0.35;
    angle = rest + (raised - rest) * (1 - (1 - k) * (1 - k));
  } else if (clamped < MINE_IMPACT_T) {
    const k = (clamped - 0.35) / (MINE_IMPACT_T - 0.35);
    angle = raised + (struck - raised) * k * k;
  } else if (clamped < 0.72) {
    angle = struck;
  } else {
    const k = (clamped - 0.72) / 0.28;
    angle = struck + (rest - struck) * k;
  }
  return angle * (facing < 0 ? -1 : 1);
};
