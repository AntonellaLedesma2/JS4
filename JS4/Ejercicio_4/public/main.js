/**
 * Ejercicio 4 — Gestión de Alumnos (Node.js + Express)
 * Frontend que consume la API REST local en /api/alumnos.
 * Permite listar, agregar, eliminar y buscar alumnos.
 */

const API = 'http://localhost:3000/api/alumnos';

let alumnos = []; // Copia local del array de alumnos (evita recargar todo el tiempo)
let query   = ''; // Término de búsqueda activo

// ── Tema oscuro / claro ───────────────────────────────────

/**
 * Alterna entre tema oscuro y claro.
 * Usa el atributo data-theme en <html> para aplicar las variables CSS.
 */
function toggleTheme() {
  const html = document.documentElement;
  html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', html.dataset.theme);
}

// Aplica el tema guardado en localStorage al cargar la página
(function aplicarTemaGuardado() {
  const saved = localStorage.getItem('theme');
  if (saved) document.documentElement.dataset.theme = saved;
})();

// ── Cargar alumnos desde la API ───────────────────────────

/**
 * Hace GET /api/alumnos y guarda el resultado en `alumnos`.
 * Renderiza la tabla al terminar.
 */
async function cargarAlumnos() {
  try {
    const { data } = await axios.get(API);
    alumnos = data;
    renderizar(alumnos);
    actualizarMeta(alumnos.length, alumnos.length);
  } catch (err) {
    toast('Error al conectar con el servidor', 'err');
  }
}

// ── Agregar alumno (POST) ─────────────────────────────────

/**
 * Lee los campos del formulario, valida y hace POST /api/alumnos.
 * Si tiene éxito, agrega el nuevo alumno a la lista local y re-renderiza.
 */
async function agregarAlumno() {
  const nombre = document.getElementById('fNombre').value.trim();
  const email  = document.getElementById('fEmail').value.trim();
  const curso  = document.getElementById('fCurso').value.trim();
  const nota   = Number(document.getElementById('fNota').value);
  const errEl  = document.getElementById('formError');

  // Validación básica en el cliente
  if (!nombre || !email || !curso) {
    errEl.textContent = 'Nombre, email y curso son obligatorios.';
    return;
  }
  errEl.textContent = '';

  // Mostrar spinner en el botón mientras espera la respuesta
  const btn = document.getElementById('addBtn');
  btn.disabled = true;
  btn.classList.add('loading');

  try {
    const { data: nuevo } = await axios.post(API, { nombre, email, curso, nota });
    alumnos.push(nuevo); // Agregar a la copia local sin recargar todo

    // Limpiar todos los campos del formulario
    ['fNombre','fEmail','fCurso','fNota'].forEach(id => document.getElementById(id).value = '');

    // Re-renderizar respetando el filtro activo
    renderizar(filtrarLocal());
    actualizarMeta(filtrarLocal().length, alumnos.length, query);
    toast(`✓ Alumno "${nuevo.nombre}" agregado (ID ${nuevo.id})`, 'ok');
  } catch (err) {
    toast('Error al agregar alumno', 'err');
  } finally {
    // Restaurar el botón sin importar el resultado
    btn.disabled = false;
    btn.classList.remove('loading');
  }
}

// ── Eliminar alumno (DELETE) ──────────────────────────────

/**
 * Hace DELETE /api/alumnos/:id y elimina el alumno de la lista local.
 * @param {number} id - ID del alumno a eliminar
 */
async function eliminarAlumno(id) {
  try {
    await axios.delete(`${API}/${id}`);
    // Remover de la copia local (sin recargar desde la API)
    alumnos = alumnos.filter(a => a.id !== id);
    renderizar(filtrarLocal());
    actualizarMeta(filtrarLocal().length, alumnos.length, query);
    toast('Alumno eliminado', 'ok');
  } catch (err) {
    toast('Error al eliminar', 'err');
  }
}

// ── Filtro en tiempo real ─────────────────────────────────

/**
 * Filtra el array local según el texto del input de búsqueda.
 * No hace nuevas llamadas a la API.
 */
function filtrar() {
  query = document.getElementById('searchInput').value.trim();
  // Mostrar u ocultar el botón X según haya texto
  document.getElementById('clearBtn').style.display = query ? 'flex' : 'none';
  const resultado = filtrarLocal();
  renderizar(resultado);
  actualizarMeta(resultado.length, alumnos.length, query);
}

/**
 * Filtra el array `alumnos` por nombre o curso.
 * @returns {Array} Alumnos que coinciden con `query`
 */
function filtrarLocal() {
  if (!query) return alumnos;
  const q = query.toLowerCase();
  return alumnos.filter(a =>
    a.nombre.toLowerCase().includes(q) ||
    a.curso.toLowerCase().includes(q)
  );
}

/** Limpia el input de búsqueda y muestra todos los alumnos */
function limpiarBusqueda() {
  document.getElementById('searchInput').value = '';
  filtrar();
}

// ── Renderizado de la tabla ───────────────────────────────

/**
 * Genera el HTML de las filas de la tabla y lo inserta en el DOM.
 * Si la lista está vacía, muestra el estado vacío.
 * @param {Array} lista - Alumnos a mostrar
 */
function renderizar(lista) {
  const tbody = document.getElementById('tbody');
  const empty = document.getElementById('empty');

  if (lista.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'flex';
    // Personalizar el mensaje según si hay búsqueda activa o no
    document.getElementById('emptyMsg').textContent =
      query ? `Sin resultados para "${query}"` : 'No hay alumnos cargados.';
    return;
  }

  empty.style.display = 'none';

  // Construir las filas con animación escalonada
  tbody.innerHTML = lista.map((a, i) => `
    <tr style="animation-delay:${i * 25}ms">
      <td>#${a.id}</td>
      <td class="td-name">${resaltar(a.nombre, query)}</td>
      <td>${a.email}</td>
      <td>${resaltar(a.curso, query)}</td>
      <td><span class="nota-badge ${notaClase(a.nota)}">${a.nota}</span></td>
      <td>
        <button class="btn danger-btn" onclick="eliminarAlumno(${a.id})" title="Eliminar alumno">
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
          </svg>
        </button>
      </td>
    </tr>
  `).join('');
}

// ── Helpers ───────────────────────────────────────────────

/**
 * Determina la clase CSS del badge de nota según el valor.
 * Alta: >= 8 | Media: >= 6 | Baja: < 6
 * @param {number} nota
 * @returns {string} Clase CSS
 */
function notaClase(nota) {
  if (nota >= 8) return 'nota-high';
  if (nota >= 6) return 'nota-mid';
  return 'nota-low';
}

/**
 * Resalta las coincidencias del término de búsqueda dentro de un texto.
 * @param {string} texto   - Texto donde buscar
 * @param {string} termino - Término a resaltar
 * @returns {string} HTML con coincidencias en <mark>
 */
function resaltar(texto, termino) {
  if (!termino) return texto;
  const re = new RegExp(`(${termino.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return texto.replace(re, '<mark>$1</mark>');
}

/**
 * Actualiza el contador de alumnos en la barra de búsqueda.
 * @param {number} encontrados - Alumnos visibles
 * @param {number} total       - Total de alumnos
 * @param {string} busqueda    - Término activo (opcional)
 */
function actualizarMeta(encontrados, total, busqueda) {
  const meta = document.getElementById('meta');
  meta.textContent = busqueda
    ? `${encontrados} de ${total} alumnos`
    : `${total} alumnos`;
}

/**
 * Muestra una notificación flotante temporaria.
 * @param {string} msg  - Texto del toast
 * @param {string} tipo - 'ok' | 'err'
 */
function toast(msg, tipo) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast ${tipo} show`;
  // Se oculta automáticamente después de 3 segundos
  setTimeout(() => el.classList.remove('show'), 3000);
}

// ── Botón "volver arriba" ─────────────────────────────────

/** Hace scroll suave hasta el tope de la página */
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Muestra el botón de "volver arriba" cuando el usuario baja más de 300px.
 */
window.addEventListener('scroll', function () {
  const btn = document.getElementById('scrollTopBtn');
  if (window.scrollY > 300) {
    btn.classList.add('visible');
  } else {
    btn.classList.remove('visible');
  }
});

// ── Iniciar la app ────────────────────────────────────────
cargarAlumnos();
