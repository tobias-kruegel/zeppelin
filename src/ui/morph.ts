// Gleicht vorhandene Elemente an neues HTML an, statt sie auszutauschen. So bleiben Fokus, Regler und Rollposition erhalten.
export function morph(el: Element, html: string) { const t = document.createElement('template'); t.innerHTML = html; kids(el, t.content); }
function kids(a: Node, b: Node) { let x = a.firstChild, y = b.firstChild; while (y) { const ny = y.nextSibling; if (!x) a.appendChild(y); else { const nx: ChildNode | null = x.nextSibling; if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName || (x instanceof Element && y instanceof Element && x.getAttribute('data-key') !== y.getAttribute('data-key'))) a.replaceChild(y, x); else if (x instanceof Element && y instanceof Element) one(x, y); else if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; x = nx; } y = ny; } while (x) { const n: ChildNode | null = x.nextSibling; a.removeChild(x); x = n; } }
function one(a: Element, b: Element) {
  for (const t of [...a.attributes]) if (!b.hasAttribute(t.name) && !(a instanceof HTMLDetailsElement && t.name === 'open')) a.removeAttribute(t.name); for (const t of [...b.attributes]) if (a.getAttribute(t.name) !== t.value) a.setAttribute(t.name, t.value);
  if (a instanceof HTMLInputElement) { const v = b.getAttribute('value') ?? ''; if (a.type === 'checkbox') a.checked = b.hasAttribute('checked'); else if (a.value !== v && document.activeElement !== a) a.value = v; return; }
  if (a instanceof HTMLSelectElement) { kids(a, b); const s = [...a.options].find(o => o.hasAttribute('selected')); if (s) a.value = s.value; return; } kids(a, b);
}
