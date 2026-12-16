import { esc } from '../utils/dom.js';

export function mostrarAlerta(texto, titulo = 'Atención') {
  return new Promise(resolve => {
    const f = document.createElement('div');
    f.className = 'modal-fondo';
    f.innerHTML = `<div class="modal" role="alertdialog" aria-modal="true"><h2>${esc(titulo)}</h2><p>${esc(texto)}</p><button class="btn" id="bOk">Entendido</button></div>`;
    const cerrar = () => { f.remove(); document.removeEventListener('keydown', tecla); resolve(); };
    const tecla = e => { if (e.key === 'Escape') cerrar(); };
    document.addEventListener('keydown', tecla);
    f.addEventListener('click', e => { if (e.target === f) cerrar(); });
    document.body.appendChild(f);
    f.querySelector('#bOk').addEventListener('click', cerrar);
    f.querySelector('#bOk').focus();
  });
}