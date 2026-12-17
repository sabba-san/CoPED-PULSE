// Android back: MainActivity calls window.__copedHandleBack() and closes the app when it returns false.
// The most recently pushed handler runs first; returning false passes back to the handler below it.
const handlers = [];

export function pushBackHandler(handler) {
  handlers.push(handler);
  return () => {
    const index = handlers.lastIndexOf(handler);
    if (index !== -1) handlers.splice(index, 1);
  };
}

if (typeof window !== 'undefined') {
  window.__copedHandleBack = () => {
    for (let i = handlers.length - 1; i >= 0; i -= 1) {
      if (handlers[i]() !== false) return true;
    }
    return false;
  };
}
