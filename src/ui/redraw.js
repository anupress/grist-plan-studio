// Other tables send no change events, so their names are read again on focus and every 15 s. A redraw replaces the buttons, and one
// that lands between a press and its release loses the click: up to 1.22.1 that took the first click after working elsewhere in Grist.
// So the background read draws only when what it read differs, and then only once the pointer is up.

/** What was read, as one string: Maps and Sets as their entries, so equal content reads equal. */
export const snapshot = (value) => JSON.stringify(value, (k, v) => (v instanceof Map || v instanceof Set ? [...v] : v));

/**
 * Returns a function that resolves once no pointer is held down on `target`: at once when none is, and after `capMs` at the latest
 * (a release that never arrives must not stop redraws).
 */
export function pointerGate(target, capMs = 1500) {
  let held = null;
  const open = () => { held?.resolve(); held = null; };
  target.addEventListener('pointerdown', () => {
    if (held) return;
    let resolve;
    held = { promise: new Promise((r) => { resolve = r; }), resolve };
  }, true);
  // after the click that follows the release
  target.addEventListener('pointerup', () => setTimeout(open), true);
  target.addEventListener('pointercancel', open, true);
  return () => {
    if (!held) return Promise.resolve();
    const cap = setTimeout(open, capMs);
    return held.promise.finally(() => clearTimeout(cap));
  };
}
