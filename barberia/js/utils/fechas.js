export const hora = d => d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
export const fecha = d => d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
export const isoDia = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const inicioDelDia = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const sumarDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const deIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };