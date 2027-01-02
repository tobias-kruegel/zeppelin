// Kleine Strichzeichen für Knöpfe, Überschriften und Kennzahlen
const Z = {
  zeppelin: '<path d="M2 11c3-5 15-5 19 0-4 5-16 5-19 0zM18 8l3-3v12l-3-3M9 15v3h5v-3"/>',
  linie: '<path d="M5 19a2 2 0 1 0 0-.01M19 5a2 2 0 1 0 0-.01M7 19h7a3.500 3.500 0 0 0 0-7h-4a3.500 3.500 0 0 1 0-7h7"/>',
  kreis: '<path d="M19.500 9A8 8 0 0 0 5 8M4.500 15A8 8 0 0 0 19 16M5 3.500V8h4.500M19 20.500V16h-4.500"/>',
  stift: '<path d="M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4"/>', hoch: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', zu: '<path d="M6 6l12 12M18 6L6 18"/>', zurueck: '<path d="M9 6l-5 5 5 5M4 11h10a5 5 0 0 1 0 10h-3"/>',
  start: '<path d="M6 21V4M6 5c5-3 8 3 13 0v9c-5 3-8-3-13 0"/>', strecke: '<path d="M4 18l5-12 6 12 5-12M3 21h18"/>',
  uhr: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2"/>',
  gaeste: '<path d="M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-8 13-8 13 0M16 4.500a3.500 3.500 0 0 1 0 6.200M18 14c2.300.8 3.500 2.700 3.500 6"/>',
  landkarte: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  karte: '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v8a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2zM14 6v2M14 11v2M14 16v2M7 11h4"/>',
  haken: '<path d="M5 12.500l4.500 4.500L19 7"/>', achtung: '<path d="M12 4l9 16H3zM12 10v4M12 17v.01"/>',
  kompass: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.500 8.500l-2 5-5 2 2-5z"/>', brief: '<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>',
  barometer: '<path d="M4 18a9.500 9.500 0 1 1 16 0zM12 15l4-6M6.500 13H8M16.500 13H18M12 7.500V9"/>', waage: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
  kiste: '<path d="M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10"/>',
  muenzen: '<path d="M4 7c0-3 10-3 10 0s-10 3-10 0zM4 7v5c0 3 10 3 10 0V7M10 16c0 3 10 3 10 0s-10-3-10 0zM10 16v3c0 3 10 3 10 0v-3"/>',
  bank: '<path d="M3 9l9-5 9 5zM5 9v8M10 9v8M14 9v8M19 9v8M3 20h18M4 17h16"/>', buch: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',
  pokal: '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 4 2 5 4 5M16 6h4c0 4-2 5-4 5M12 14v4M8 20h8"/>', werkzeug: '<path d="M14.500 6.500a4 4 0 0 0-5 5L3 18l3 3 6.500-6.500a4 4 0 0 0 5-5L15 12l-3-3z"/>',
};
export type Zeichen = keyof typeof Z;
export const z = (n: Zeichen) => `<svg class="z" viewBox="0 0 24 24" aria-hidden="true">${Z[n]}</svg>`;
