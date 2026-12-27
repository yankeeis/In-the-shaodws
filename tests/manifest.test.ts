import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { frameSequences, imageByKey, images, locations, packs, sheets } from '../src/assets/manifest';

const publicPath = (file: string): string => join(process.cwd(), 'public', decodeURIComponent(file));

const pngSize = (file: string): { width: number; height: number } => {
  const buffer = readFileSync(publicPath(file));
  expect(buffer.subarray(1, 4).toString('ascii')).toBe('PNG');
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
};

describe('manifest', () => {
  it('has unique keys', () => {
    const keys = [...packs.map((p) => p.key), ...sheets.map((s) => s.key), ...images.map((i) => i.key)];
    expect(new Set(sheets.map((s) => s.key)).size).toBe(sheets.length);
    expect(new Set(images.map((i) => i.key)).size).toBe(images.length);
    expect(keys.length).toBeGreaterThan(0);
  });

  it('every sheet file exists with declared dimensions and frames fit', () => {
    for (const sheet of sheets) {
      expect(existsSync(publicPath(sheet.file)), sheet.file).toBe(true);
      expect(pngSize(sheet.file), sheet.file).toEqual({ width: sheet.sheetWidth, height: sheet.sheetHeight });
      for (const animation of sheet.animations) {
        expect(animation.frames, `${sheet.key}/${animation.name}`).toBeGreaterThan(0);
        expect(animation.fps).toBeGreaterThan(0);
        expect(animation.frames * sheet.frameWidth, `${sheet.key}/${animation.name}`).toBeLessThanOrEqual(sheet.sheetWidth);
        expect((animation.row + 1) * sheet.frameHeight).toBeLessThanOrEqual(sheet.sheetHeight);
      }
    }
  });

  it('every image and frame sequence file exists with declared dimensions', () => {
    for (const image of images) {
      expect(pngSize(image.file), image.file).toEqual({ width: image.width, height: image.height });
    }
    for (const sequence of frameSequences) {
      for (const animation of sequence.animations) {
        expect(animation.files.length).toBeGreaterThan(0);
        for (const file of animation.files) {
          expect(pngSize(file), file).toEqual({ width: sequence.frameWidth, height: sequence.frameHeight });
        }
      }
    }
  });

  it('locations reference known layers and cover all seven places', () => {
    expect(locations.map((location) => location.id)).toEqual([
      'title-dusk',
      'village',
      'zone1-sunset-forest',
      'rocky-pass',
      'zone2-cave',
      'zone3-dark-forest',
      'cemetery',
    ]);
    for (const location of locations) {
      expect(location.layers.length).toBeGreaterThan(0);
      for (const layer of location.layers) expect(imageByKey(layer.imageKey).key).toBe(layer.imageKey);
    }
  });

  it('placeholder packs are marked placeholder everywhere', () => {
    const placeholderPacks = new Set(packs.filter((pack) => pack.status === 'placeholder').map((pack) => pack.key));
    expect(placeholderPacks.size).toBe(0);
    for (const sheet of sheets) expect(sheet.placeholder).toBe(placeholderPacks.has(sheet.pack));
    for (const image of images) expect(image.placeholder).toBe(placeholderPacks.has(image.pack));
  });
});
