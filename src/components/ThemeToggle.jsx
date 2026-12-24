import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

// index.html applies the theme before first paint; this reads and changes it.
const current = () => document.documentElement.getAttribute('data-theme') || 'light';

const ThemeToggle = () => {
  const [theme, setTheme] = useState(current);

  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(current()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    const root = document.documentElement;
    root.classList.add('theme-switching');
    root.setAttribute('data-theme', next);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', next);
    try {
      localStorage.setItem('theme-preference', next); // an explicit choice overrides the system
    } catch { /* private mode: the choice lasts for this visit */ }
  };

  const Icon = theme === 'light' ? Moon : Sun;
  return (
    <button type="button" className="cc-ft-theme" onClick={toggle}>
      <Icon size={18} aria-hidden="true" /> {theme === 'light' ? 'Dark mode' : 'Light mode'}
    </button>
  );
};

export default ThemeToggle;
