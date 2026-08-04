import { useEffect } from 'react';

const THEME_LINKS = [
  {
    id: 'public-theme-fa',
    href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css',
  },
  {
    id: 'public-theme-open-sans',
    href: 'https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600&display=swap',
  },
  {
    id: 'public-theme-flaticon',
    href: '/theme/lib/flaticon/font/flaticon.css',
  },
  {
    id: 'public-theme-animate',
    href: '/theme/lib/animate/animate.min.css',
  },
] as const;

/** Loads SafeCam theme CSS only while the public layout is mounted. */
export function usePublicThemeAssets(): void {
  useEffect(() => {
    const created: HTMLLinkElement[] = [];

    for (const link of THEME_LINKS) {
      if (document.getElementById(link.id)) {
        continue;
      }
      const el = document.createElement('link');
      el.id = link.id;
      el.rel = 'stylesheet';
      el.href = link.href;
      document.head.appendChild(el);
      created.push(el);
    }

    return () => {
      for (const el of created) {
        el.remove();
      }
    };
  }, []);
}
