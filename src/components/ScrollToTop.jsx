import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// A new page starts at the top. Filters only change the query, so they leave the
// scroll position alone, and on Back and Forward the browser restores it.
const ScrollToTop = () => {
  const { pathname } = useLocation();
  const type = useNavigationType();
  const last = useRef(pathname);

  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    if (type !== 'POP') window.scrollTo(0, 0);
  }, [pathname, type]);

  return null;
};

export default ScrollToTop;
