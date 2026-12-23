// Simple line icons drawn for this app.
const s = { fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;
export const IconToday = () => <svg viewBox="0 0 24 24" {...s} aria-hidden="true"><path d="M4 6h16v14H4z" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>;
export const IconTopics = () => <svg viewBox="0 0 24 24" {...s} aria-hidden="true"><path d="M5 20c0-6 14-4 14-10S9 4 9 4" /><circle cx="5" cy="20" r="1.6" /><circle cx="9" cy="4" r="1.6" /></svg>;
export const IconPlay = () => <svg viewBox="0 0 24 24" {...s} aria-hidden="true"><path d="M6 8h12a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3c-2 0-3-2-6-2s-4 2-6 2a3 3 0 0 1-3-3v-3a3 3 0 0 1 3-3z" /><path d="M8 11v3M6.5 12.5h3" /></svg>;
export const IconHall = () => <svg viewBox="0 0 24 24" {...s} aria-hidden="true"><path d="M3 9l9-5 9 5M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18" /></svg>;
export const IconClose = () => <svg viewBox="0 0 24 24" {...s} width="26" height="26" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>;
export const IconBack = () => <svg viewBox="0 0 24 24" {...s} width="26" height="26" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>;
export const IconSettings = () => <svg viewBox="0 0 24 24" {...s} width="28" height="28" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></svg>;
/** Safari's Share symbol, for the install guide. */
export const IconShare = () => <svg viewBox="0 0 24 24" {...s} aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4" /><path d="M6 11H5v10h14V11h-1" /></svg>;
export const IconAddSquare = () => <svg viewBox="0 0 24 24" {...s} aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M12 8v8M8 12h8" /></svg>;
