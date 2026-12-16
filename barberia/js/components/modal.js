import { esc } from '../utils/dom.js';

export function pedirMotivo(motivos, titulo = '¿Por qué cancelas la cita?') {
  return new Promise(resolve => {
    const f = document.createElement('div');
    f.className = 'modal-fondo';
    f.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><h2>${esc(titulo)}</h2><form>
      ${motivos.map((m, i) => `<label class="radio"><input type="radio" name="motivo" value="${esc(m)}" ${i === 0 ? 'required' : ''}> ${esc(m)}</label>`).join('')}
      <textarea class="oculto" maxlength="200" placeholder="Cuéntanos el motivo" aria-label="Otro motivo"></textarea>
      <p class="err oculto" role="alert"></p>
      <div class="fila"><button type="button" class="btn sec" data-volver>Volver</button><button class="btn" type="submit">Confirmar</button></div></form></div>`;
    const fin = v => { f.remove(); document.removeEventListener('keydown', tecla); resolve(v); };
    const tecla = e => { if (e.key === 'Escape') fin(null); };
    document.addEventListener('keydown', tecla);
    document.body.appendChild(f);
    const otro = f.querySelector('textarea'), err = f.querySelector('.err');
    f.querySelectorAll('input[name=motivo]').forEach(r => r.addEventListener('change', () => {
      otro.classList.toggle('oculto', r.value !== 'Otro');
      if (r.value === 'Otro') otro.focus();
    }));
    f.querySelector('[data-volver]').addEventListener('click', () => fin(null));
    f.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      let m = f.querySelector('input[name=motivo]:checked')?.value || '';
      if (m === 'Otro') {
        const t = otro.value.trim();
        if (t.length < 3) { err.textContent = 'Escribe el motivo, mínimo 3 letras.'; err.classList.remove('oculto'); return; }
        m = 'Otro: ' + t;
      }
      fin(m);
    });
  });
}