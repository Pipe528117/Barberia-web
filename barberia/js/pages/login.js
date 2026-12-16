import { $ } from '/js/utils/dom.js';
import { entrarConGoogle, entrarConCorreo, obtenerPerfil, rutaSegunRol, recuperarContrasena, cerrarSesion } from '/js/services/auth.service.js';

const wrapper = $('.wrapper');

$('.register-link').addEventListener('click', e => { e.preventDefault(); wrapper.classList.add('active'); });
$('.login-link').addEventListener('click', e => { e.preventDefault(); wrapper.classList.remove('active'); });

const mostrarError = (selector, texto) => { $(selector).textContent = texto; };

(async () => {
  try {
    const perfil = await obtenerPerfil();
    if (perfil) location.replace(rutaSegunRol(perfil.rol));
  } catch { /* sin sesión o sin conexión: se queda en el login */ }
})();


$('#btn-google-login').addEventListener('click', async e => {
  const boton = e.currentTarget;
  boton.disabled = true;
  mostrarError('#google-error', '');
  const { error } = await entrarConGoogle();
  if (error) {
    mostrarError('#google-error', 'No se pudo iniciar con Google. Intenta de nuevo.');
    boton.disabled = false;
  }
});


$('#barber-login-form').addEventListener('submit', async e => {
  e.preventDefault();
  const boton = e.target.querySelector('button[type=submit]');
  boton.disabled = true;
  mostrarError('#barber-error', '');
  try {
    await entrarConCorreo($('#barber-email').value.trim(), $('#barber-pass').value);
    const perfil = await obtenerPerfil();
    if (!perfil || perfil.rol === 'cliente') { await cerrarSesion(); throw new Error('sin_acceso'); }
    location.replace(rutaSegunRol(perfil.rol));
  } catch (err) {
    mostrarError('#barber-error', err.message === 'sin_acceso'
      ? 'Esta cuenta no tiene acceso de equipo.'
      : 'Correo o contraseña incorrectos.');
    $('#barber-pass').value = '';
    boton.disabled = false;
  }
});

const modal = $('#reset-modal');
const abrir = () => { $('#reset-feedback').textContent = ''; modal.classList.add('show'); $('#reset-email').focus(); };
const cerrar = () => modal.classList.remove('show');

$('#open-reset-modal').addEventListener('click', e => { e.preventDefault(); abrir(); });
$('#close-reset-modal').addEventListener('click', cerrar);
modal.addEventListener('click', e => { if (e.target === modal) cerrar(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });

$('#reset-pass-form').addEventListener('submit', async e => {
  e.preventDefault();
  const boton = e.target.querySelector('button[type=submit]');
  boton.disabled = true;
  try { await recuperarContrasena($('#reset-email').value.trim()); } catch { /* no revelamos si el correo existe */ }
  $('#reset-feedback').textContent = 'Si el correo está registrado, te enviamos las instrucciones.';
  e.target.reset();
  boton.disabled = false;
});