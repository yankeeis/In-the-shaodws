import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { beginCharge, endCharge, idleCharge, resolveMove } from '../src/game/controls';

describe('archer charge ownership', () => {
  it('only the owning pointer releases the shot, with its held time', () => {
    const charging = beginCharge(idleCharge(), 7, 1000);
    expect(endCharge(charging, 8, 1700)).toEqual({ state: charging, heldMs: null });
    expect(endCharge(charging, 'key', 1700)).toEqual({ state: charging, heldMs: null });
    expect(endCharge(charging, 7, 1700)).toEqual({ state: idleCharge(), heldMs: 700 });
  });

  it('a second source cannot steal or restart a held charge', () => {
    const charging = beginCharge(idleCharge(), 7, 1000);
    expect(beginCharge(charging, 'key', 1500)).toBe(charging);
    expect(beginCharge(charging, 9, 1500)).toBe(charging);
    // Keyboard charge likewise ignores the action button until J is released.
    const keyCharging = beginCharge(idleCharge(), 'key', 1000);
    expect(endCharge(keyCharging, 7, 2000).heldMs).toBeNull();
    expect(endCharge(keyCharging, 'key', 2000).heldMs).toBe(1000);
  });

  it('pointercancel / lost capture cancels instead of firing a charged shot', () => {
    const charging = beginCharge(idleCharge(), 7, 1000);
    const cancelled = endCharge(charging, 7, 5000, true);
    expect(cancelled).toEqual({ state: idleCharge(), heldMs: null });
    // And the next press can charge again (no stuck chargeStart).
    expect(beginCharge(cancelled.state, 7, 6000).source).toBe(7);
  });
});

describe('both movement directions held', () => {
  it('most recently pressed direction wins, keyboard included', () => {
    expect(resolveMove(true, true, -1)).toBe(-1);
    expect(resolveMove(true, true, 1)).toBe(1);
    expect(resolveMove(true, false, 1)).toBe(-1);
    expect(resolveMove(false, true, -1)).toBe(1);
    expect(resolveMove(false, false, -1)).toBe(0);
  });
});

describe('scene control wiring', () => {
  const scene = readFileSync('src/scenes/step-a-scene.ts', 'utf8');

  it('action button captures its pointer and cancel never shoots', () => {
    expect(scene).toContain('this.actionBtn?.setPointerCapture(event.pointerId)');
    expect(scene).toContain("this.actionBtn?.addEventListener('pointercancel', cancelCharge)");
    expect(scene).toContain("this.actionBtn?.addEventListener('lostpointercapture', cancelCharge)");
    expect(scene).not.toContain("addEventListener('pointercancel', releaseCharge)");
  });

  it('blur, hidden tab, panel and scene restart clear held input', () => {
    expect(scene).toContain("window.addEventListener('blur', clearOnBlur)");
    expect(scene).toContain("document.addEventListener('visibilitychange', clearOnHidden)");
    expect(scene).toContain('private clearControls(): void');
    expect(scene).not.toContain('chargeStart');
    expect(scene).not.toContain('chargePointer');
  });
});
