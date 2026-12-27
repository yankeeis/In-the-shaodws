import type { LocationDef } from './locations';

// Location transition loading screen: crossing a sub-location / zone edge on
// foot fades smoothly to dark, shows the destination name with a small Lamp
// loading indicator, swaps the hero to the far side of the same edge while
// fully dark, then fades back in. Walking stays walking — the arrival point
// is just inside the edge the hero crossed, never the location spawn/tablet,
// and a held direction keeps walking once the fade lifts.

export const LOCATION_TRANSITION = {
  /** Smooth dark fade-in (matches the .sa-transition opacity transition). */
  fadeInMs: 240,
  /** Hero repositioned here, once the screen is fully dark. */
  swapMs: 300,
  /** Fade back in starts here, after the name has been readable. */
  fadeOutAtMs: 520,
  /** Transition over; held movement resumes. */
  totalMs: 760,
} as const;

/** How far inside the crossed edge the hero arrives (px). */
export const CROSSING_EDGE_ARRIVAL_PX = 48;

export type LocationTransitionPhase = 'fade-in' | 'dark' | 'fade-out' | 'done';

export const locationTransitionPhaseAt = (elapsedMs: number): LocationTransitionPhase => {
  if (elapsedMs < LOCATION_TRANSITION.fadeInMs) return 'fade-in';
  if (elapsedMs < LOCATION_TRANSITION.fadeOutAtMs) return 'dark';
  if (elapsedMs < LOCATION_TRANSITION.totalMs) return 'fade-out';
  return 'done';
};

export interface LocationTransitionContent {
  readonly title: string;
  readonly subtitle: string;
  readonly loadingLabel: string;
}

export const locationTransitionContent = (location: LocationDef): LocationTransitionContent => ({
  title: location.name,
  subtitle: `${location.zoneName} · ${location.subtitle}`,
  loadingLabel: 'Kraunama…',
});

/**
 * Arrival x for walking across an edge into `target`: just inside the edge
 * that was crossed, in the direction of travel. Deliberately not
 * `target.spawnX` / `target.tabletX` — crossing on foot is not a teleport.
 */
export const crossingArrivalX = (target: LocationDef, direction: 1 | -1): number =>
  direction > 0
    ? target.fromX + CROSSING_EDGE_ARRIVAL_PX
    : target.toX - CROSSING_EDGE_ARRIVAL_PX;
