/**
 * Ejercicio 2 — Formulario POST
 * Busca un usuario en la API de JSONPlaceholder por nombre y/o email,
 * mostrando el ID que ya tiene asignado en el sistema.
 */

const API_URL = 'https://jsonplaceholder.typicode.com/users';

// Estado del tema: true = oscuro, false = claro
let isDark = true;

// ── Tema oscuro / claro ───────────────────────────────────

/**
 * Alterna entre tema oscuro y claro.
 * Guarda la preferencia en localStorage para recordarla en recargas.
 */
function toggleTheme() {
  isDark = !isDark;
  // Agrega/quita la clase 'light' en el body (las variables CSS reaccionan a ella)
  document.body.classList.toggle('light', !isDark);
  // Muestra el ícono correcto según el tema activo
  document.getElementById('iconSun').style.display  = isDark ? 'inline-block' : 'none';
  document.getElementById('iconMoon').style.display = isDark ? 'none' : 'inline-block';
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Aplica el tema guardado en localStorage al cargar la página
(function aplicarTemaGuardado() {
  const saved = localStorage.getItem('theme');
  if (saved === 'light') {
    isDark = false;
    document.body.classList.add('light');
    document.getElementById('iconSun').style.display  = 'none';
    document.getElementById('iconMoon').style.display = 'inline-block';
  }
})();

// ── Validación del formulario ─────────────────────────────

/**
 * Valida los campos del formulario.
 * Se requiere al menos nombre O email; el email debe tener formato válido.
 * @returns {Object|null} Objeto {nombre, email} si es válido, null si no.
 */
function validar() {
  const nombre = document.getElementById('nombre').value.trim();
  const email  = document.getElementById('email').value.trim();
  let ok = true;

  if (!nombre && !email) {
    // Ninguno de los dos fue completado
    mostrarError('nombre', 'Ingresá al menos nombre o email');
    mostrarError('email',  'Ingresá al menos nombre o email');
    ok = false;
  } else {
    limpiarError('nombre');
    // Validar formato del email si fue ingresado
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      mostrarError('email', 'Formato de email inválido');
      ok = false;
    } else {
      limpiarError('email');
    }
  }

  return ok ? { nombre, email } : null;
}

/** Muestra un mensaje de error debajo del campo indicado */
function mostrarError(campo, msg) {
  document.getElementById('error-' + campo).textContent = msg;
  document.getElementById(campo).classList.add('field-error-input');
}

/** Limpia el mensaje de error de un campo */
function limpiarError(campo) {
  document.getElementById('error-' + campo).textContent = '';
  document.getElementById(campo).classList.remove('field-error-input');
}

// ── Búsqueda de usuario ───────────────────────────────────

/**
 * Consulta la API de JSONPlaceholder, busca al usuario por nombre/email
 * y muestra su ID asignado. Si no lo encuentra, lo informa.
 */
async function buscarUsuario() {
  // Primero validar; si hay errores, no continuar
  const datos = validar();
  if (!datos) return;

  // Mostrar estado de carga en el botón
  const btn = document.getElementById('submitBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Buscando...';

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Error al contactar la API (' + response.status + ')');
    const users = await response.json();

    const nombreLower = datos.nombre.toLowerCase();
    const emailLower  = datos.email.toLowerCase();

    let match = null;

    if (datos.nombre && datos.email) {
      // Coincidencia en AMBOS campos (más precisa)
      match = users.find(u =>
        u.name.toLowerCase().includes(nombreLower) &&
        u.email.toLowerCase() === emailLower
      );
      // Si no hay coincidencia exacta, buscar coincidencia parcial en cualquiera
      if (!match) {
        match = users.find(u =>
          u.name.toLowerCase().includes(nombreLower) ||
          u.email.toLowerCase() === emailLower
        );
      }
    } else if (datos.nombre) {
      // Solo nombre
      match = users.find(u => u.name.toLowerCase().includes(nombreLower));
    } else if (datos.email) {
      // Solo email
      match = users.find(u => u.email.toLowerCase() === emailLower);
    }

    mostrarRespuesta(match, datos);

  } catch (err) {
    mostrarToast('Error: ' + err.message, 'err');
  } finally {
    // Restaurar el botón sin importar el resultado
    btn.disabled = false;
    btn.innerHTML = '<i class="ti ti-search"></i> Buscar';
  }
}

// ── Renderizado de la respuesta ───────────────────────────

/**
 * Muestra los datos del usuario encontrado (o un mensaje de "no encontrado").
 * @param {Object|null} user  - Usuario encontrado o null
 * @param {Object}      datos - Datos que ingresó el usuario
 */
function mostrarRespuesta(user, datos) {
  // Ocultar el estado vacío y mostrar el bloque de respuesta
  document.getElementById('responseEmpty').style.display = 'none';
  document.getElementById('responseBody').style.display  = 'block';

  const badge = document.getElementById('statusBadge');

  if (user) {
    // ── Usuario encontrado ──
    badge.className = 'status-badge badge-found';
    badge.innerHTML = '<i class="ti ti-check"></i><span>Usuario encontrado</span>';

    document.getElementById('resId').textContent       = user.id;
    document.getElementById('resName').textContent     = user.name;
    document.getElementById('resEmail').textContent    = user.email;
    document.getElementById('resUsername').textContent = '@' + user.username;
    document.getElementById('resMethod').textContent   = 'GET /users (JSONPlaceholder)';

    // JSON completo del usuario
    document.getElementById('jsonBlock').textContent = JSON.stringify({
      id:       user.id,
      name:     user.name,
      username: user.username,
      email:    user.email,
      phone:    user.phone,
      website:  user.website
    }, null, 2);

    mostrarToast('✓ ID ' + user.id + ' encontrado para ' + user.name, 'ok');
  } else {
    // ── Usuario no encontrado ──
    badge.className = 'status-badge badge-notfound';
    badge.innerHTML = '<i class="ti ti-alert-triangle"></i><span>No encontrado</span>';

    document.getElementById('resId').textContent       = '—';
    document.getElementById('resName').textContent     = datos.nombre || '—';
    document.getElementById('resEmail').textContent    = datos.email  || '—';
    document.getElementById('resUsername').textContent = '—';
    document.getElementById('resMethod').textContent   = 'GET /users (JSONPlaceholder)';
    document.getElementById('jsonBlock').textContent   =
      '// Ningún usuario coincide con los datos ingresados.\n' +
      '// Probá con: Leanne Graham / Sincere@april.biz';

    mostrarToast('Sin coincidencias en la API', 'warn');
  }
}

// ── Reset del formulario ──────────────────────────────────

/** Limpia los campos y vuelve al estado inicial de la tarjeta de respuesta */
function resetForm() {
  document.getElementById('nombre').value = '';
  document.getElementById('email').value  = '';
  limpiarError('nombre');
  limpiarError('email');
  document.getElementById('responseEmpty').style.display = 'flex';
  document.getElementById('responseBody').style.display  = 'none';
}

// ── Toast (notificación flotante) ─────────────────────────

/**
 * Muestra una notificación temporal en la esquina inferior derecha.
 * @param {string} msg  - Texto a mostrar
 * @param {string} tipo - 'ok' | 'err' | 'warn'
 */
function mostrarToast(msg, tipo) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className   = 'toast ' + tipo + ' show';
  // Se oculta automáticamente después de 3.2 segundos
  setTimeout(() => t.classList.remove('show'), 3200);
}

// ── Botón "volver arriba" ─────────────────────────────────

/** Hace scroll suave hasta el top de la página */
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Observa el scroll de la ventana.
 * Si el usuario bajó más de 300px, muestra el botón de "volver arriba".
 */
window.addEventListener('scroll', function () {
  const btn = document.getElementById('scrollTopBtn');
  if (window.scrollY > 300) {
    btn.classList.add('visible');
  } else {
    btn.classList.remove('visible');
  }
});
