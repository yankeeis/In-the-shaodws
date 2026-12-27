import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  CROSSING_EDGE_ARRIVAL_PX, LOCATION_TRANSITION, crossingArrivalX,
  locationTransitionContent, locationTransitionPhaseAt,
} from '../src/game/location-transition';
import { LOCATIONS } from '../src/game/locations';

const css = readFileSync('src/style.css', 'utf8');
const scene = readFileSync('src/scenes/step-a-scene.ts', 'utf8');
const transitionCss = css.slice(css.indexOf('.sa-transition {'), css.indexOf('.sa-loc-banner'));

describe('location transition loading screen', () => {
  it('shows every destination name with zone/subtitle and a loading label', () => {
    for (const location of LOCATIONS) {
      const content = locationTransitionContent(location);
      expect(content.title).toBe(location.name);
      expect(content.subtitle).toBe(`${location.zoneName} · ${location.subtitle}`);
      expect(content.loadingLabel).toContain('Kraunama');
    }
  });

  it('fades to dark before the swap, holds the name, then fades back', () => {
    const t = LOCATION_TRANSITION;
    expect(t.fadeInMs).toBeLessThan(t.swapMs);
    expect(t.swapMs).toBeLessThan(t.fadeOutAtMs);
    expect(t.fadeOutAtMs).toBeLessThan(t.totalMs);
    // Readable name, but crossing never stalls walking for long.
    expect(t.fadeOutAtMs - t.fadeInMs).toBeGreaterThanOrEqual(250);
    expect(t.totalMs).toBeLessThan(900);
    expect(locationTransitionPhaseAt(0)).toBe('fade-in');
    expect(locationTransitionPhaseAt(t.swapMs)).toBe('dark');
    expect(locationTransitionPhaseAt(t.fadeOutAtMs)).toBe('fade-out');
    expect(locationTransitionPhaseAt(t.totalMs)).toBe('done');
  });

  it('walking arrival is just inside the crossed edge, never spawn/tablet teleport', () => {
    for (let i = 0; i < LOCATIONS.length; i += 1) {
      const target = LOCATIONS[i]!;
      const rightward = crossingArrivalX(target, 1);
      const leftward = crossingArrivalX(target, -1);
      expect(rightward).toBe(target.fromX + CROSSING_EDGE_ARRIVAL_PX);
      expect(leftward).toBe(target.toX - CROSSING_EDGE_ARRIVAL_PX);
      for (const arrival of [rightward, leftward]) {
        expect(arrival).toBeGreaterThan(target.fromX);
        expect(arrival).toBeLessThan(target.toX);
        expect(arrival).not.toBe(target.spawnX);
        expect(arrival).not.toBe(target.tabletX);
      }
    }
    // Adjacent sub-locations/zones: arrival stays next to the shared edge.
    for (let i = 1; i < LOCATIONS.length; i += 1) {
      const edge = LOCATIONS[i]!.fromX;
      expect(crossingArrivalX(LOCATIONS[i]!, 1) - edge).toBe(CROSSING_EDGE_ARRIVAL_PX);
      expect(edge - crossingArrivalX(LOCATIONS[i - 1]!, -1)).toBe(CROSSING_EDGE_ARRIVAL_PX);
    }
  });

  it('is a smooth dark fade with Lamp + name + loading bar, no pixel squares', () => {
    expect(transitionCss).not.toContain('repeating-conic-gradient');
    expect(css).toContain('.boss-loading {');
    expect(transitionCss).not.toContain('saBossFrames');
    expect(transitionCss).not.toContain('steps(2) infinite alternate');
    expect(transitionCss).toContain('transition: opacity 240ms ease');
    expect(transitionCss).toContain('.sa-transition-lamp');
    expect(transitionCss).toContain('.sa-transition-name');
    expect(transitionCss).toContain('.sa-transition-bar-fill');
    expect(transitionCss).toContain('prefers-reduced-motion');
    // Scene markup carries the Lamp, name/subtitle slots and loading label.
    expect(scene).toContain('sa-transition-lamp');
    expect(scene).toContain('sa-transition-name');
    expect(scene).toContain('Kraunama…');
  });

  it('crossEdge keeps walking: edge arrival, held direction not cleared', () => {
    const crossEdge = scene.slice(scene.indexOf('private crossEdge'), scene.indexOf('private beginLocationTransition'));
    expect(crossEdge).toContain('beginLocationTransition(target');
    expect(crossEdge).toContain('crossingArrivalX(target, direction)');
    expect(crossEdge).not.toContain('spawnX');
    expect(crossEdge).not.toContain('held.clear');
    expect(crossEdge).not.toContain('keys.clear');
  });
});
