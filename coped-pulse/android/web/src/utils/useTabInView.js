import { useEffect, useRef } from 'react';

/** Ref for a tab bar that scrolls sideways. Centres the open tab, and never scrolls the page itself. */
export function useTabInView(activeTab) {
  const barRef = useRef(null);
  useEffect(() => {
    const bar = barRef.current;
    const tab = bar?.querySelector('[aria-selected="true"]');
    if (tab) bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2 });
  }, [activeTab]);
  return barRef;
}
