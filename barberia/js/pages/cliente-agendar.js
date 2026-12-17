import { exigirRol } from '/js/guards/rol.guard.js';
import { salir } from '/js/services/auth.service.js';
import { crear as crearCliente } from '/js/services/clientes.service.js';
import { listarCortes } from '/js/services/servicios.service.js';
import { listarActivos } from '/js/services/barberos.service.js';
import { horasOcupadas, agendar, citasActivasDelCliente, cancelar, mensajeDeError } from '/js/services/citas.service.js';
import { mostrarAlerta } from '/js/components/alerta.js';
import { pedirMotivo } from '/js/components/modal.js';
import { $, $$, esc } from '/js/utils/dom.js';
import { hora, fecha, isoDia, deIso, inicioDelDia, sumarDias } from '/js/utils/fechas.js';
import { pesos } from '/js/utils/moneda.js';
import { HORARIO, PASO_MIN, DIAS_MAX, MOTIVOS_CLIENTE } from '/js/config/constantes.js';

const DIAS_SEM = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];
const S = {
  perfil: null, servicios: [], barberos: [], citas: [], paso: 1, mes: null,
  ocupadas: [], token: 0, sel: { servicio: null, barbero: null, dia: null, hora: null }
};

const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
const fotoSegura = u => (/^\/assets\/img\/[\w\-./]+$/.test(u || '') ? u : '');
const servicioSel = () => S.servicios.find(s => s.id === S.sel.servicio);
const barberoSel = () => S.barberos.find(b => b.id === S.sel.barbero);

function aviso(texto, tipo = 'ok') {
  const a = $('#aviso');
  a.textContent = texto || '';
  a.className = 'aviso ' + tipo + (texto ? '' : ' oculto');
}

function dibujarServicios() {
  $('#lista-servicios').innerHTML = S.servicios.map(s => `
    <button type="button" class="op-servicio" data-servicio="${s.id}" aria-pressed="${s.id === S.sel.servicio}">
      <span class="op-textos"><strong>${esc(s.nombre)}</strong>
        ${s.descripcion ? `<small>${esc(s.descripcion)}</small>` : ''}<small>${s.duracion_min} min</small></span>
      <span class="op-precio">${pesos(s.precio)}</span><span class="punto" aria-hidden="true"></span>
    </button>`).join('') || '<p class="ayuda">No hay cortes disponibles por ahora.</p>';
}

function dibujarBarberos() {
  $('#lista-barberos').innerHTML = S.barberos.map(b => {
    const f = fotoSegura(b.foto);
    return `<button type="button" class="op-barbero" data-barbero="${b.id}" aria-pressed="${b.id === S.sel.barbero}">
      <span class="foto">${f ? `<img src="${f}" alt="" loading="lazy">` : `<span class="inicial">${esc(b.nombre.charAt(0))}</span>`}</span>
      <strong>${esc(b.nombre)}</strong></button>`;
  }).join('') || '<p class="ayuda">No hay barberos disponibles por ahora.</p>';
}

function dibujarCalendario() {
  const y = S.mes.getFullYear(), m = S.mes.getMonth();
  const hoy = inicioDelDia(new Date()), limite = sumarDias(hoy, DIAS_MAX);
  const offset = (new Date(y, m, 1).getDay() + 6) % 7, total = new Date(y, m + 1, 0).getDate();
  const hayAnterior = new Date(y, m, 1) > new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  const haySiguiente = new Date(y, m + 1, 1) <= limite;
  let celdas = '<span></span>'.repeat(offset);
  for (let d = 1; d <= total; d++) {
    const f = new Date(y, m, d);
    const habil = f >= hoy && f <= limite && HORARIO.dias.includes(f.getDay());
    const elegido = S.sel.dia && isoDia(S.sel.dia) === isoDia(f);
    celdas += `<button type="button" class="cal-dia" data-dia="${isoDia(f)}" aria-pressed="${!!elegido}" ${habil ? '' : 'disabled'}>${d}</button>`;
  }
  $('#calendario').innerHTML = `
    <div class="cal-cab">
      <button type="button" class="cal-nav" data-mes="-1" aria-label="Mes anterior" ${hayAnterior ? '' : 'disabled'}><i class='bx bx-chevron-left'></i></button>
      <strong>${esc(mayus(S.mes.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })))}</strong>
      <button type="button" class="cal-nav" data-mes="1" aria-label="Mes siguiente" ${haySiguiente ? '' : 'disabled'}><i class='bx bx-chevron-right'></i></button>
    </div>
    <div class="cal-sem">${DIAS_SEM.map(d => `<span>${d}</span>`).join('')}</div>
    <div class="cal-dias">${celdas}</div>`;
}

function generarHoras() {
  const sv = servicioSel(), d = S.sel.dia, lista = [];
  for (let t = HORARIO.abre * 60; t + sv.duracion_min <= HORARIO.cierra * 60; t += PASO_MIN) {
    const ini = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, t);
    const fin = new Date(ini.getTime() + sv.duracion_min * 60000);
    const tomada = S.ocupadas.some(o => new Date(o.inicio) < fin && new Date(o.fin) > ini);
    lista.push({ ini, libre: !tomada && ini > new Date() });
  }
  return lista;
}

function dibujarHoras() {
  const caja = $('#lista-horas');
  if (!S.sel.dia) return (caja.innerHTML = '<p class="ayuda">Elige primero un día.</p>');
  if (S.ocupadas === null) return (caja.innerHTML = '<p class="ayuda">No pudimos cargar las horas. Elige el día de nuevo.</p>');
  const hs = generarHoras();
  caja.innerHTML = hs.some(h => h.libre)
    ? hs.map(h => `<button type="button" class="hora" data-hora="${h.ini.toISOString()}" aria-pressed="${h.ini.toISOString() === S.sel.hora}" ${h.libre ? '' : 'disabled'}>${esc(hora(h.ini))}</button>`).join('')
    : '<p class="ayuda">No hay horas libres este día. Elige otro día.</p>';
}

function dibujarResumenFinal() {
  const sv = servicioSel(), br = barberoSel(), ini = new Date(S.sel.hora);
  $('#resumen-final').innerHTML = `
    <dl class="resumen-lista">
      <div><dt>Corte</dt><dd>${esc(sv.nombre)}</dd></div>
      <div><dt>Barbero</dt><dd>${esc(br.nombre)}</dd></div>
      <div><dt>Fecha</dt><dd>${esc(mayus(fecha(ini)))}</dd></div>
      <div><dt>Hora</dt><dd>${esc(hora(ini))}</dd></div>
      <div class="total"><dt>Total</dt><dd>${pesos(sv.precio)}</dd></div>
    </dl>
    <p class="ayuda">Puedes cancelar tu cita desde "Mis citas".</p>`;
}

function dibujarCitas() {
  $('#nota-limite').classList.toggle('oculto', S.citas.length < 2);
  $('#lista-citas').innerHTML = S.citas.length ? S.citas.map(c => {
    const i = new Date(c.inicio);
    return `<li class="cita">
      <div class="cita-fecha"><strong>${esc(mayus(fecha(i)))}</strong><span>${esc(hora(i))}</span></div>
      <div class="cita-info"><strong>${esc(c.servicios?.nombre)}<span class="etiqueta ${esc(c.estado)}">${esc(c.estado)}</span></strong>
        <span>con ${esc(c.barberos?.nombre)} · ${pesos(c.precio_cobrado)}</span></div>
      <button type="button" class="btn sec chico" data-cancelar="${c.id}">Cancelar</button></li>`;
  }).join('') : '<li class="ayuda">Aún no tienes citas. Agenda la primera arriba.</li>';
}

function puedeContinuar() {
  if (S.paso === 1) return !!S.sel.servicio;
  if (S.paso === 2) return !!S.sel.barbero;
  if (S.paso === 3) return !!(S.sel.dia && S.sel.hora);
  return true;
}

function textoResumen() {
  const partes = [servicioSel()?.nombre, barberoSel()?.nombre.split(' ')[0],
    S.sel.dia && mayus(fecha(S.sel.dia)), S.sel.hora && hora(new Date(S.sel.hora))].filter(Boolean);
  return partes.join(' · ') || 'Elige tu corte para comenzar';
}

function actualizarBotones() {
  $('#btn-atras').classList.toggle('oculto', S.paso === 1);
  const sig = $('#btn-siguiente');
  sig.disabled = !puedeContinuar();
  sig.textContent = S.paso === 4 ? 'Confirmar cita' : 'Continuar';
  $('#resumen-texto').textContent = textoResumen();
}

async function recargarHoras() {
  const t = ++S.token;
  $('#lista-horas').innerHTML = '<p class="ayuda">Buscando horas libres…</p>';
  try {
    const o = await horasOcupadas(S.sel.barbero, inicioDelDia(S.sel.dia), sumarDias(S.sel.dia, 1));
    if (t === S.token) S.ocupadas = o;
  } catch { if (t === S.token) S.ocupadas = null; }
  if (t === S.token) dibujarHoras();
}

async function irAPaso(n, desplazar = true) {
  S.paso = n;
  $$('.paso').forEach(p => p.classList.toggle('oculto', Number(p.dataset.paso) !== n));
  $$('#pasos li').forEach(li => {
    const k = Number(li.dataset.paso);
    li.classList.toggle('activo', k === n);
    li.classList.toggle('hecho', k < n);
  });
  if (n === 3) { dibujarCalendario(); S.sel.dia ? await recargarHoras() : dibujarHoras(); }
  if (n === 4) dibujarResumenFinal();
  actualizarBotones();
  if (desplazar) $('#agendar').scrollIntoView({ block: 'start' });
}

async function confirmar() {
  $('#btn-siguiente').disabled = true;
  const sv = servicioSel(), br = barberoSel(), ini = new Date(S.sel.hora);
  const fin = new Date(ini.getTime() + sv.duracion_min * 60000);
  try {
    await agendar({ clienteId: S.perfil.cliente.id, barberoId: br.id, servicioId: sv.id, inicio: ini, fin });
    aviso(`¡Cita agendada! ${mayus(fecha(ini))} a las ${hora(ini)} con ${br.nombre}.`);
    S.sel = { servicio: null, barbero: null, dia: null, hora: null };
    S.ocupadas = [];
    dibujarServicios(); dibujarBarberos();
    await cargarCitas();
    await irAPaso(1, false);
    $('#aviso').scrollIntoView({ block: 'center' });
  } catch (e) {
    const msg = mensajeDeError(e);
    await mostrarAlerta(msg);
    if (/tomada/.test(msg)) { S.sel.hora = null; await irAPaso(3, false); }
  } finally { actualizarBotones(); }
}

async function cargarCitas() {
  try { S.citas = await citasActivasDelCliente(S.perfil.cliente.id); }
  catch { S.citas = []; aviso('No pudimos cargar tus citas. Recarga la página.', 'err'); }
  dibujarCitas();
}

async function cancelarCita(id) {
  const motivo = await pedirMotivo(MOTIVOS_CLIENTE);
  if (!motivo) return;
  try {
    await cancelar(id, motivo);
    aviso('Tu cita fue cancelada.');
    await cargarCitas();
    if (S.paso === 3 && S.sel.dia) await recargarHoras();
  } catch (e) { await mostrarAlerta(mensajeDeError(e)); }
}

async function entrarAlSistema() {
  $('#nombre-cliente').textContent = S.perfil.cliente.nombre.split(' ')[0];
  await cargarCitas();
  $('#agendar').classList.remove('oculto');
  $('#mis-citas').classList.remove('oculto');
  dibujarServicios(); dibujarBarberos();
  await irAPaso(1, false);
}

$('#lista-servicios').addEventListener('click', e => {
  const b = e.target.closest('[data-servicio]'); if (!b) return;
  S.sel.servicio = b.dataset.servicio; S.sel.hora = null;
  dibujarServicios(); actualizarBotones();
});
$('#lista-barberos').addEventListener('click', e => {
  const b = e.target.closest('[data-barbero]'); if (!b) return;
  S.sel.barbero = b.dataset.barbero; S.sel.hora = null; S.ocupadas = [];
  dibujarBarberos(); actualizarBotones();
});
$('#calendario').addEventListener('click', async e => {
  const nav = e.target.closest('[data-mes]');
  if (nav) { S.mes = new Date(S.mes.getFullYear(), S.mes.getMonth() + Number(nav.dataset.mes), 1); return dibujarCalendario(); }
  const d = e.target.closest('[data-dia]'); if (!d || d.disabled) return;
  S.sel.dia = deIso(d.dataset.dia); S.sel.hora = null;
  dibujarCalendario(); actualizarBotones();
  await recargarHoras();
});
$('#lista-horas').addEventListener('click', e => {
  const h = e.target.closest('[data-hora]'); if (!h || h.disabled) return;
  S.sel.hora = h.dataset.hora; dibujarHoras(); actualizarBotones();
});
$('#btn-atras').addEventListener('click', () => irAPaso(S.paso - 1));
$('#btn-siguiente').addEventListener('click', () => {
  if (!puedeContinuar()) return;
  S.paso < 4 ? irAPaso(S.paso + 1) : confirmar();
});
$('#lista-citas').addEventListener('click', e => {
  const b = e.target.closest('[data-cancelar]'); if (b) cancelarCita(b.dataset.cancelar);
});
$('#btn-salir').addEventListener('click', salir);
$('#btn-salir-movil').addEventListener('click', salir);

$('#form-perfil').addEventListener('submit', async e => {
  e.preventDefault();
  const boton = e.target.querySelector('button[type=submit]'), err = $('#perfil-error');
  const nombre = $('#nombre').value.trim(), telefono = $('#telefono').value.trim();
  err.textContent = '';
  if (nombre.length < 2) return (err.textContent = 'Escribe tu nombre completo.');
  if (!/^[0-9+ ]{7,15}$/.test(telefono)) return (err.textContent = 'El celular solo lleva números, entre 7 y 15 dígitos.');
  boton.disabled = true;
  try {
    S.perfil.cliente = await crearCliente({ userId: S.perfil.user.id, nombre, telefono, correo: S.perfil.user.email });
    $('#vista-perfil').classList.add('oculto');
    await entrarAlSistema();
  } catch { err.textContent = 'No se pudieron guardar tus datos. Intenta de nuevo.'; }
  finally { boton.disabled = false; }
});

async function iniciar() {
  S.perfil = await exigirRol('cliente');
  try { [S.servicios, S.barberos] = await Promise.all([listarCortes(), listarActivos()]); }
  catch { $('#cargando').textContent = 'No pudimos cargar la información. Recarga la página.'; return; }
  const hoy = new Date();
  S.mes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  $('#cargando').classList.add('oculto');
  if (S.perfil.cliente) return entrarAlSistema();
  $('#nombre').value = S.perfil.user.user_metadata?.full_name || '';
  $('#vista-perfil').classList.remove('oculto');
}
iniciar();