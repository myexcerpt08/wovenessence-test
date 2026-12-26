'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

/* One big circular loader for every page: on first load, on every change of
   page (link, router.push, Back / Forward). Mounted once in app/layout.js. */
const MIN_MS = 500; /* how long it stays visible at least */
const MAX_MS = 8000; /* safety: a navigation that never happens cannot lock the screen */

export default function PageLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const timer = useRef(null);

  function hideAfter(ms) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), ms);
  }

  /* the page has arrived - layout effect, so it is covered before it is painted */
  useLayoutEffect(() => {
    setVisible(true);
    hideAfter(MIN_MS);
    return () => clearTimeout(timer.current);
  }, [pathname]);

  /* show at once on clicking a link to another page */
  useEffect(() => {
    function onClick(e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.('a[href]');
      if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      /* files and API downloads do not change the page */
      if (url.pathname.startsWith('/api/') || /\.[a-z0-9]+$/i.test(url.pathname)) return;
      setVisible(true);
      hideAfter(MAX_MS);
    }
    /* capture phase: next/link cancels the event before it bubbles up */
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  if (!visible) return null;
  return <Spinner />;
}

export function Spinner() {
  return (
    <div role="status" aria-label="Loading" className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/80 print:hidden">
      <div className="h-24 w-24 animate-spin rounded-full border-[8px] border-[#e5e7eb] border-t-[#0a5c43]" />
    </div>
  );
}
