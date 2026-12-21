import localFont from 'next/font/local';

// Selbst gehostet (DSGVO): die Dateien kommen aus @fontsource-variable und werden mit der Seite ausgeliefert.
// Red Hat Display trägt die Überschriften, Figtree den Text; globals.css setzt --f-display und --f-text.
export const titelSchrift = localFont({
  src: '../node_modules/@fontsource-variable/red-hat-display/files/red-hat-display-latin-wght-normal.woff2',
  weight: '300 900',
  variable: '--f-titel',
  display: 'swap',
  fallback: ['Segoe UI', 'system-ui', 'sans-serif'],
});

export const textSchrift = localFont({
  src: '../node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2',
  weight: '300 900',
  variable: '--f-fliess',
  display: 'swap',
  fallback: ['Segoe UI', 'system-ui', 'sans-serif'],
});
