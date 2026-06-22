/* ─────────────────────────────────────────
   Configuración global
───────────────────────────────────────── */
const API_URL = 'https://jsonplaceholder.typicode.com/users'; // endpoint de la API
const avatarColors = ['purple', 'teal', 'coral'];             // colores cíclicos para los avatares

/* ─────────────────────────────────────────
   Utilidades
───────────────────────────────────────── */

// Devuelve las iniciales de un nombre completo (máximo 2 palabras)
function getInitials(name) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

// Actualiza el texto de estado y activa/desactiva el spinner de carga
function setStatus(msg, loading = false) {
  document.getElementById('status-text').textContent = msg;
  document.getElementById('spinner').classList.toggle('active', loading);
}

// Limpia el contenedor de resultados
function limpiarResultados() {
  document.getElementById('resultados').innerHTML = '';
}

/* ─────────────────────────────────────────
   Renderizado de tarjetas
───────────────────────────────────────── */

// Genera y agrega una tarjeta por cada usuario recibido
// 'metodo' indica si se cargó con fetch o axios (afecta el badge y el color)
function mostrarUsuarios(usuarios, metodo) {
  const contenedor = document.getElementById('resultados');

  usuarios.forEach((u, i) => {
    // Asigna color de avatar de forma cíclica
    const color = avatarColors[i % avatarColors.length];

    const card = document.createElement('div');
    card.className = 'card';
    card.style.animationDelay = `${i * 40}ms`; // entrada escalonada

    card.innerHTML = `
      <span class="badge ${metodo}">${metodo}</span>
      <div class="card-top">
        <div class="avatar ${color}">${getInitials(u.name)}</div>
        <div>
          <div class="card-name">${u.name}</div>
          <div class="card-username">@${u.username}</div>
        </div>
      </div>
      <hr class="card-divider">
      <div class="card-email">
        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <rect x="2" y="4" width="20" height="16" rx="2"/>
          <path d="m2 7 10 7 10-7"/>
        </svg>
        ${u.email.toLowerCase()}
      </div>
    `;

    contenedor.appendChild(card);
  });
}

/* ─────────────────────────────────────────
   Carga de datos
───────────────────────────────────────── */

// Carga usuarios usando la API nativa fetch()
async function cargarConFetch() {
  limpiarResultados();
  setStatus('Cargando con fetch...', true);
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    const usuarios = await response.json();
    mostrarUsuarios(usuarios, 'fetch');
    setStatus(`✓ ${usuarios.length} usuarios cargados con fetch`);
  } catch (error) {
    setStatus(`Error: ${error.message}`);
  }
}

// Carga usuarios usando la librería axios
async function cargarConAxios() {
  limpiarResultados();
  setStatus('Cargando con axios...', true);
  try {
    const { data: usuarios } = await axios.get(API_URL);
    mostrarUsuarios(usuarios, 'axios');
    setStatus(`✓ ${usuarios.length} usuarios cargados con axios`);
  } catch (error) {
    setStatus(`Error: ${error.message}`);
  }
}

/* ─────────────────────────────────────────
   Botón scroll-to-top
───────────────────────────────────────── */

const scrollBtn = document.getElementById('scrollTop');

// Muestra el botón solo cuando el usuario bajó más de 300px
window.addEventListener('scroll', () => {
  scrollBtn.classList.toggle('visible', window.scrollY > 300);
});

/* ─────────────────────────────────────────
   Toggle Dark / Light mode
───────────────────────────────────────── */

const themeBtn = document.getElementById('themeToggle');

// Aplica el tema guardado en localStorage al cargar la página
const saved = localStorage.getItem('theme');
if (saved === 'light') document.body.classList.add('light');

// Alterna la clase 'light' en body y guarda la preferencia
themeBtn.addEventListener('click', () => {
  document.body.classList.toggle('light');
  localStorage.setItem('theme', document.body.classList.contains('light') ? 'light' : 'dark');
});
