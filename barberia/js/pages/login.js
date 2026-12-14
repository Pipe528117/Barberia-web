const wrapper = document.querySelector('.wrapper');
const registerLink = document.querySelector('.register-link');
const loginLink = document.querySelector('.login-link');

// Animación entre Vista Cliente y Vista Barbero/Admin
registerLink.addEventListener('click', (e) => {
    e.preventDefault();
    wrapper.classList.add('active');
});

loginLink.addEventListener('click', (e) => {
    e.preventDefault();
    wrapper.classList.remove('active');
});

// 1. Inicio de Sesión con Google (Cliente)
const btnGoogle = document.getElementById('btn-google-login');
btnGoogle.addEventListener('click', () => {
    console.log('Iniciando sesión con Google...');
    // Conectar aquí Google Auth / Firebase y luego redirigir:
    // window.location.href = 'cliente-dashboard.html';
});

// 2. Inicio de Sesión Barbero / Admin
const barberForm = document.getElementById('barber-login-form');
barberForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const correo = document.getElementById('barber-email').value;
    const password = document.getElementById('barber-pass').value;

    console.log('Validando barbero:', correo);
    // Enviar correo y password a tu backend y luego redirigir:
    // window.location.href = 'admin-citas.html';
});

// 3. Control del Modal para Cambiar Contraseña
const resetModal = document.getElementById('reset-modal');
const openResetBtn = document.getElementById('open-reset-modal');
const closeResetBtn = document.getElementById('close-reset-modal');
const resetForm = document.getElementById('reset-pass-form');
const resetFeedback = document.getElementById('reset-feedback');

openResetBtn.addEventListener('click', (e) => {
    e.preventDefault();
    resetFeedback.textContent = '';
    resetModal.classList.add('show');
});

closeResetBtn.addEventListener('click', () => {
    resetModal.classList.remove('show');
});

// Cerrar modal si hace clic fuera de la caja
resetModal.addEventListener('click', (e) => {
    if (e.target === resetModal) {
        resetModal.classList.remove('show');
    }
});

// Envío del correo para recuperar contraseña
resetForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailRecuperacion = document.getElementById('reset-email').value;

    // Aquí conectas tu endpoint para enviar el correo/código de cambio de clave
    resetFeedback.textContent = `¡Listo! Enviamos las instrucciones a ${emailRecuperacion}`;
    resetForm.reset();
});