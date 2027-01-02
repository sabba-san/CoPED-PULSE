/** True when the device asks for less motion. CSS handles the styles; this is for scrolling and page changes. */
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** `behavior` for scrollIntoView. */
export const scrollBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');
