export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = t => { const d = document.createElement('div'); d.textContent = t ?? ''; return d.innerHTML; };