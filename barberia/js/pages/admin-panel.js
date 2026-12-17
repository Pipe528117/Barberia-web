import { exigirRol } from '/js/guards/rol.guard.js';
import { salir } from '/js/services/auth.service.js';

const perfil = await exigirRol('admin');
document.querySelector('#nombre').textContent = perfil.barbero.nombre;
document.querySelector('#btn-salir').addEventListener('click', salir);