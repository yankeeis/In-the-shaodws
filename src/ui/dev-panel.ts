// Dev-only panel (backtick). Imported dynamically behind import.meta.env.DEV
// in main.ts, so it is excluded from production builds.
import type Phaser from 'phaser';
import { SAVE_KEY, derivedStats, gainXp, serializeSave } from '../game/logic';
import { loadSession, saveSession } from '../game/session';

export const installDevPanel = (game: Phaser.Game): void => {
  let root: HTMLDivElement | null = null;

  const jump = (scene: string, registry: Record<string, unknown> = {}): void => {
    for (const [key, value] of Object.entries(registry)) game.registry.set(key, value);
    for (const active of game.scene.getScenes(true)) game.scene.stop(active.scene.key);
    game.scene.start(scene);
    toggle(false);
  };

  const build = (): HTMLDivElement => {
    const panel = document.createElement('div');
    panel.className = 'dev-panel';
    const title = document.createElement('div');
    title.className = 'dev-title';
    title.textContent = 'DEV (` uždaryti)';
    panel.append(title);
    const status = document.createElement('div');
    status.className = 'dev-status';
    panel.append(status);
    const refresh = (): void => {
      const player = loadSession(240).player;
      status.textContent =
        `Lygis ${player.level} · XP ${player.xp} · Auksas ${player.gold} · ` +
        `Įveikta ${player.kills} · HP ${Math.round(player.hp)}/${derivedStats(player).maxHp} · ` +
        `Bosai ${player.bossDefeated ? 1 : 0}${player.boss2Defeated ? 1 : 0}${player.boss3Defeated ? 1 : 0}`;
    };
    const add = (label: string, action: () => void): void => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'dev-button';
      button.textContent = label;
      button.addEventListener('click', () => { action(); refresh(); });
      panel.append(button);
    };
    const player = () => loadSession(240).player;
    add('+1000 aukso', () => { player().gold += 1000; saveSession(); });
    add('+500 patirties', () => { gainXp(player(), 500); saveSession(); });
    add('+1 lygis', () => { gainXp(player(), 100000); player().level = Math.min(player().level, 30); saveSession(); });
    add('Pilna gyvybė + eliksyrai', () => {
      const p = player();
      p.hp = derivedStats(p).maxHp;
      p.healthPotions += 5;
      p.powerPotions += 2;
      saveSession();
    });
    add('+20 medžiagų', () => {
      const p = player();
      p.ore += 20; p.wood += 20; p.leather += 20; p.bone += 20; p.essence += 20;
      saveSession();
    });
    add('Atrakinti visas zonas', () => {
      const p = player();
      p.kills = Math.max(p.kills, 60);
      p.bossDefeated = true;
      p.boss2Defeated = true;
      saveSession();
    });
    add('Simuliuoti 8 val. neprisijungus', () => {
      const p = player();
      const past = Date.now() - 8 * 60 * 60 * 1000;
      p.lastSeenAt = past;
      window.localStorage.setItem(SAVE_KEY, serializeSave(p, past));
      window.location.reload();
    });
    add('→ Kaimas', () => jump('village'));
    add('→ 1 zona', () => jump('zone1', { zone: 1 }));
    add('→ 2 zona', () => { player().bossDefeated = true; saveSession(); jump('zone1', { zone: 2 }); });
    add('→ 3 zona', () => {
      const p = player();
      p.bossDefeated = true; p.boss2Defeated = true; saveSession();
      jump('zone1', { zone: 3 });
    });
    add('→ Bosas 1 (golemas)', () => jump('boss', { bossId: 1 }));
    add('→ Bosas 2 (gliuzė)', () => jump('boss', { bossId: 2 }));
    add('→ Bosas 3 (budelis)', () => jump('boss', { bossId: 3 }));
    add('Ištrinti išsaugojimą', () => {
      window.localStorage.removeItem(SAVE_KEY);
      window.location.reload();
    });
    refresh();
    return panel;
  };

  const toggle = (force?: boolean): void => {
    const show = force ?? !root;
    if (show && !root) {
      root = build();
      document.body.append(root);
    } else if (!show && root) {
      root.remove();
      root = null;
    }
  };

  window.addEventListener('keydown', (event) => {
    if (event.key === '`' || event.code === 'Backquote') {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      toggle();
    }
  });
};
