export const de = (v: number) => Math.round(v).toLocaleString('de-DE');
export const t1 = (v: number) => (Math.round(v * 10) / 10).toLocaleString('de-DE');
export const mark = (v: number) => Math.abs(v) >= 1e6 ? (v / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + ' Mio. M' : de(v) + ' M';
export const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
