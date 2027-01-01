import Phaser from 'phaser';

export interface LightSource {
  readonly screenX: number;
  readonly screenY: number;
  readonly radius: number;
}

export interface AtmosphereFrame {
  readonly active: boolean;
  readonly time: number;
  readonly camX: number;
  readonly width: number;
  readonly groundY: number;
  readonly fires: readonly LightSource[];
  readonly windows: readonly LightSource[];
}

const BEAM = 'atmo-beam';
const GLOW = 'atmo-glow';
const MIST = 'atmo-mist';
const DOT = 'atmo-dot';
const HAZE = 'atmo-haze';
const HAZE_LAYERS = [{ depth: 1.1, alpha: 0.42 }, { depth: 1.3, alpha: 0.28 }, { depth: 1.5, alpha: 0.15 }] as const;
const BEAM_COUNT = 5;
const BEAM_SPACING = 190;
const BEAM_PARALLAX = 0.55;
const MOTE_COUNT = 26;
const EMBER_COUNT = 10;
const MIST_COUNT = 3;

const canvasTexture = (scene: Phaser.Scene, key: string, width: number, height: number, draw: (context: CanvasRenderingContext2D) => void): void => {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) return;
  draw(texture.context);
  texture.refresh();
};

const radial = (context: CanvasRenderingContext2D, size: number): void => {
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.45, 'rgba(255,255,255,0.4)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
};

const beam = (context: CanvasRenderingContext2D): void => {
  for (let y = 0; y < 512; y += 4) {
    const spread = 26 + (y / 512) * 70;
    const center = 190 - (y / 512) * 130;
    const strength = Math.sin((y / 512) * Math.PI) * 0.9 + 0.05;
    const gradient = context.createLinearGradient(center - spread, 0, center + spread, 0);
    gradient.addColorStop(0, 'rgba(255,255,255,0)');
    gradient.addColorStop(0.5, `rgba(255,255,255,${strength.toFixed(3)})`);
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(center - spread, y, spread * 2, 4);
  }
};

const wrap = (value: number, size: number): number => ((value % size) + size) % size;

export class Atmosphere {
  private readonly beams: Phaser.GameObjects.Image[];
  private readonly motes: Phaser.GameObjects.Image[];
  private readonly mist: Phaser.GameObjects.Image[];
  private readonly embers: Phaser.GameObjects.Image[];
  private readonly glows: Phaser.GameObjects.Image[] = [];
  private readonly haze: Phaser.GameObjects.Image[];
  private readonly sun: Phaser.GameObjects.Image;

  constructor(private readonly scene: Phaser.Scene) {
    canvasTexture(scene, BEAM, 256, 512, beam);
    canvasTexture(scene, GLOW, 128, 128, (context) => radial(context, 128));
    canvasTexture(scene, MIST, 128, 128, (context) => radial(context, 128));
    canvasTexture(scene, DOT, 3, 3, (context) => { context.fillStyle = '#ffffff'; context.fillRect(0, 0, 3, 3); });
    canvasTexture(scene, HAZE, 4, 256, (context) => {
      const gradient = context.createLinearGradient(0, 0, 0, 256);
      gradient.addColorStop(0, 'rgba(255,255,255,0)');
      gradient.addColorStop(0.45, 'rgba(255,255,255,0.35)');
      gradient.addColorStop(0.85, 'rgba(255,255,255,1)');
      gradient.addColorStop(1, 'rgba(255,255,255,0.7)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, 4, 256);
    });
    this.haze = HAZE_LAYERS.map(({ depth, alpha }, index) => scene.add.image(0, 0, HAZE).setOrigin(0, 1).setDepth(depth).setAlpha(alpha)
      .setTint(index === 0 ? 0xd99a86 : index === 1 ? 0xb9808a : 0x9a6a80).setScrollFactor(0).setVisible(false));
    this.sun = scene.add.image(0, 0, GLOW).setDepth(0.9).setTint(0xffb070).setBlendMode(Phaser.BlendModes.ADD).setScrollFactor(0).setVisible(false);
    const make = (count: number, key: string, depth: number, tint: number, blend: Phaser.BlendModes): Phaser.GameObjects.Image[] =>
      Array.from({ length: count }, () => scene.add.image(0, 0, key).setDepth(depth).setTint(tint).setBlendMode(blend).setScrollFactor(0).setVisible(false));
    this.beams = make(BEAM_COUNT, BEAM, 2.4, 0xffd59a, Phaser.BlendModes.ADD);
    this.mist = make(MIST_COUNT, MIST, 2.5, 0xc9a7c0, Phaser.BlendModes.NORMAL);
    this.motes = make(MOTE_COUNT, DOT, 2.6, 0xffe2b0, Phaser.BlendModes.ADD);
    this.embers = make(EMBER_COUNT, DOT, 7.1, 0xffa04a, Phaser.BlendModes.ADD);
  }

  update(frame: AtmosphereFrame): void {
    const { active, time, camX, width, groundY } = frame;
    this.haze.forEach((image) => image.setVisible(active).setPosition(0, groundY + 6).setDisplaySize(width, groundY * 0.78));
    this.sun.setVisible(active).setPosition(width * 0.78 - wrap(camX * 0.015, 24), groundY * 0.36)
      .setDisplaySize(width * 1.25, width * 1.25).setAlpha(0.42 + 0.04 * Math.sin(time / 2600));
    const span = BEAM_COUNT * BEAM_SPACING;
    this.beams.forEach((image, index) => {
      const x = wrap(index * BEAM_SPACING + (index % 2) * 47 - camX * BEAM_PARALLAX, span) - 120;
      image.setVisible(active && x < width + 130)
        .setPosition(x, groundY + 10).setOrigin(0.4, 1)
        .setDisplaySize(150 + (index % 3) * 36, Math.max(320, groundY - 60))
        .setAlpha(0.15 + 0.07 * Math.sin(time / 1900 + index * 1.7));
    });
    this.mist.forEach((image, index) => {
      const x = wrap(index * 260 + time * 0.006 * (1 + index * 0.4) - camX * 0.8, width + 420) - 210;
      image.setVisible(active).setPosition(x, groundY - 14).setDisplaySize(380, 92).setAlpha(0.2);
    });
    this.motes.forEach((image, index) => {
      const x = wrap(index * 97 + Math.sin(time / 1400 + index) * 22 - camX * 0.7, width + 40) - 20;
      const rise = wrap(index * 53 + time * (0.006 + (index % 4) * 0.002), 250);
      image.setVisible(active).setPosition(x, groundY - 12 - rise)
        .setScale(index % 5 === 0 ? 1 : 0.67)
        .setAlpha(Math.sin((rise / 250) * Math.PI) * (0.35 + 0.35 * Math.abs(Math.sin(time / 700 + index))));
    });
    this.embers.forEach((image, index) => {
      const fire = frame.fires[0];
      const rise = wrap(index * 11 + time * 0.028, 88);
      image.setVisible(fire !== undefined);
      if (!fire) return;
      image.setPosition(fire.screenX + Math.sin(time / 320 + index * 2.1) * (3 + rise * 0.14), fire.screenY - 18 - rise)
        .setScale(0.67).setAlpha(1 - rise / 88);
    });
    const sources = [...frame.fires.map((source) => ({ source, tint: 0xff9a3c, base: 0.34 })), ...frame.windows.map((source) => ({ source, tint: 0xffc46a, base: 0.3 }))];
    while (this.glows.length < sources.length) this.glows.push(this.scene.add.image(0, 0, GLOW).setDepth(7.05).setBlendMode(Phaser.BlendModes.ADD).setScrollFactor(0));
    this.glows.forEach((image, index) => {
      const entry = sources[index];
      image.setVisible(entry !== undefined);
      if (!entry) return;
      const flicker = Math.sin(time / 110 + index * 3) * 0.025 + Math.sin(time / 47 + index) * 0.015;
      image.setPosition(entry.source.screenX, entry.source.screenY).setTint(entry.tint)
        .setDisplaySize(entry.source.radius * 2, entry.source.radius * 2).setAlpha(entry.base + flicker);
    });
  }
}
