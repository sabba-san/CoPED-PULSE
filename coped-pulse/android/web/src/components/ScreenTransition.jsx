import React, { useEffect, useRef, useState } from 'react';

// Keep in step with --motion-enter and --motion-exit in index.css.
const ENTER_MS = 380;
export const EXIT_MS = 260;

/**
 * Slides a full-screen overlay in and out. Pass the overlay as children, or a falsy value to close it.
 * While it closes, the last content stays on screen and the layer swallows taps, so a double tap
 * cannot reach the screen behind.
 * `layer` is the overlay's z-index class. `covered` means a higher overlay is open: a screen that opens
 * or closes underneath one stays still, so the page behind never shows between the two.
 */
export function ScreenTransition({ layer = 'z-40', covered = false, children }) {
  const open = Boolean(children);
  const lastChildren = useRef(null);
  if (open) lastChildren.current = children;

  // A new visit gets a new key, so reopening during the exit never reuses the old screen's state.
  const [visit, setVisit] = useState({ id: 0, open, covered, leaving: false, still: false });
  if (visit.open !== open) {
    setVisit({ id: open ? visit.id + 1 : visit.id, open, covered, leaving: !open, still: covered || visit.covered });
  } else if (visit.covered !== covered) {
    setVisit({ ...visit, covered });
  }
  const { leaving, still } = visit;

  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => {
      lastChildren.current = null;
      setVisit((prev) => ({ ...prev, leaving: false }));
    }, still ? ENTER_MS : EXIT_MS);
    return () => clearTimeout(timer);
  }, [leaving, still]);

  if (!open && !leaving) return null;
  const motion = still ? '' : leaving ? 'screen-out' : 'screen-in';
  return (
    <div data-screen={leaving ? 'leaving' : 'open'} className={`fixed inset-0 overflow-hidden ${layer}`}>
      <div key={visit.id} inert={leaving} className={`absolute inset-0 ${leaving ? 'pointer-events-none' : ''} ${motion}`}>
        {lastChildren.current}
      </div>
    </div>
  );
}
