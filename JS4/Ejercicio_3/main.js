/**
 * Ejercicio 3 — Buscador de Usuarios
 * Carga usuarios desde la API de JSONPlaceholder y permite filtrarlos
 * por nombre en tiempo real, sin hacer nuevas llamadas a la API.
 */

const API_URL = 'https://jsonplaceholder.typicode.com/users';

// Paleta de colores para los avatares (se aplica en rotación)
const COLORS = ['purple', 'teal', 'coral', 'green'];

let usuarios = []; // Array completo de usuarios cargados desde la API
let query    = ''; // Término de búsqueda actual

// ── Tema oscuro / claro ───────────────────────────────────

/**
 * Alterna entre tema oscuro y claro.
 * Usa data-theme en el elemento <html> para cambiar las variables CSS.
 */
function toggleTheme() {
  const html = document.documentElement;
  html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', html.dataset.theme);
}

// Aplica el tema guardado en localStorage al iniciar
(function aplicarTemaGuardado() {
  const saved = localStorage.getItem('theme');
  if (saved) document.documentElement.dataset.theme = saved;
})();

// ── Inicialización ────────────────────────────────────────

/**
 * Punto de entrada principal.
 * Muestra skeletons mientras carga y luego renderiza las tarjetas reales.
 */
async function init() {
  mostrarSkeletons(6); // Mostrar 6 placeholders de carga

  try {
    // Axios parsea el JSON automáticamente; `data` ya es el array de usuarios
    const { data } = await axios.get(API_URL);
    usuarios = data;
    renderizar(usuarios);
    actualizarMeta(usuarios.length, usuarios.length);
  } catch (error) {
    // Mostrar mensaje de error en el grid si la API falla
    document.getElementById('grid').innerHTML =
      `<p style="color:var(--text3);font-size:14px">Error al cargar: ${error.message}</p>`;
  }
}

// ── Filtro en tiempo real ─────────────────────────────────

/**
 * Filtra el array en memoria según lo que escribe el usuario.
 * No hace nuevas peticiones a la API.
 */
function filtrar() {
  query = document.getElementById('searchInput').value.trim();

  // Mostrar/ocultar el botón de limpiar (X) según haya texto
  document.getElementById('clearBtn').style.display = query ? 'flex' : 'none';

  // Filtrar por nombre (insensible a mayúsculas)
  const resultado = usuarios.filter(u =>
    u.name.toLowerCase().includes(query.toLowerCase())
  );

  renderizar(resultado);
  actualizarMeta(resultado.length, usuarios.length, query);

  // Mostrar u ocultar el estado vacío
  const empty = document.getElementById('empty');
  if (resultado.length === 0 && query) {
    document.getElementById('emptyTerm').textContent = query;
    empty.style.display = 'flex';
  } else {
    empty.style.display = 'none';
  }
}

/** Limpia el input de búsqueda y vuelve a mostrar todos los usuarios */
function limpiarBusqueda() {
  document.getElementById('searchInput').value = '';
  filtrar();
  document.getElementById('searchInput').focus();
}

// ── Renderizado de tarjetas ───────────────────────────────

/**
 * Construye y pinta las tarjetas de usuario en el grid.
 * @param {Array} lista - Array de usuarios a mostrar
 */
function renderizar(lista) {
  const grid = document.getElementById('grid');
  grid.innerHTML = ''; // Limpiar el grid antes de renderizar

  lista.forEach((u, i) => {
    // Rotar colores de avatar según el índice
    const color = COLORS[i % COLORS.length];
    const card  = document.createElement('div');
    card.className = 'card';
    // Delay escalonado para la animación de entrada
    card.style.animationDelay = `${i * 30}ms`;

    // Resaltar coincidencias del término buscado en el nombre
    const nombre = resaltar(u.name, query);

    card.innerHTML = `
      <div class="card-top">
        <div class="avatar ${color}">${iniciales(u.name)}</div>
        <div>
          <div class="card-name">${nombre}</div>
          <div class="card-username">@${u.username}</div>
        </div>
      </div>
      <hr class="divider">
      <div class="card-row">
        <svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/>
        </svg>
        ${u.email.toLowerCase()}
      </div>
      <div class="card-row">
        <svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/>
        </svg>
        ${u.address.city}
      </div>
      <div class="card-row">
        <svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.08 5.18 2 2 0 0 1 5.07 3h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L9.09 10.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 17z"/>
        </svg>
        ${u.phone.split(' ')[0]}
      </div>
    `;
    grid.appendChild(card);
  });
}

// ── Helpers ───────────────────────────────────────────────

/**
 * Extrae las primeras dos iniciales del nombre completo.
 * @param {string} name - Nombre completo
 * @returns {string} Dos letras en mayúscula (ej: "LG" para "Leanne Graham")
 */
function iniciales(name) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

/**
 * Envuelve las coincidencias del término en <mark> para resaltarlas visualmente.
 * @param {string} texto   - Texto donde buscar
 * @param {string} termino - Término a resaltar
 * @returns {string} HTML con las coincidencias marcadas
 */
function resaltar(texto, termino) {
  if (!termino) return texto;
  // Escapar caracteres especiales de regex para evitar errores
  const regex = new RegExp(`(${termino.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return texto.replace(regex, '<mark>$1</mark>');
}

/**
 * Actualiza el texto de meta-información ("X de Y usuarios coinciden con...").
 * @param {number} encontrados - Cantidad de resultados actuales
 * @param {number} total       - Total de usuarios cargados
 * @param {string} busqueda    - Término buscado (opcional)
 */
function actualizarMeta(encontrados, total, busqueda) {
  const meta = document.getElementById('searchMeta');
  if (!busqueda) {
    meta.textContent = `${total} usuarios cargados`;
  } else {
    meta.textContent = `${encontrados} de ${total} usuarios coinciden con "${busqueda}"`;
  }
}

// ── Skeletons de carga ────────────────────────────────────

/**
 * Muestra N tarjetas placeholder mientras se carga la API.
 * @param {number} n - Cantidad de skeletons a mostrar
 */
function mostrarSkeletons(n) {
  const grid = document.getElementById('grid');
  grid.innerHTML = Array.from({ length: n }, () => `
    <div class="skeleton">
      <div style="display:flex;gap:12px;margin-bottom:14px">
        <div class="sk-line" style="width:44px;height:44px;border-radius:50%;flex-shrink:0"></div>
        <div style="flex:1">
          <div class="sk-line" style="height:14px;width:70%;margin-bottom:8px"></div>
          <div class="sk-line" style="height:11px;width:40%"></div>
        </div>
      </div>
      <div class="sk-line" style="height:1px;margin-bottom:12px"></div>
      <div class="sk-line" style="height:12px;width:80%;margin-bottom:8px"></div>
      <div class="sk-line" style="height:12px;width:55%;margin-bottom:8px"></div>
      <div class="sk-line" style="height:12px;width:65%"></div>
    </div>
  `).join('');
}

// ── Botón "volver arriba" ─────────────────────────────────

/** Hace scroll suave hasta el top de la página */
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Muestra u oculta el botón según cuánto se scrolleó.
 * El umbral es de 300px para que no aparezca con poco scroll.
 */
window.addEventListener('scroll', function () {
  const btn = document.getElementById('scrollTopBtn');
  if (window.scrollY > 300) {
    btn.classList.add('visible');
  } else {
    btn.classList.remove('visible');
  }
});

// ── Arrancar la aplicación ────────────────────────────────
init();
