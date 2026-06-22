const express = require('express');
const cors    = require('cors');
const app     = express();
const PORT    = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));  // sirve el frontend desde /public

// ── Datos en memoria ──────────────────────────────────
let alumnos = [
  { id: 1, nombre: 'Valentina López',  email: 'vale@email.com',   curso: 'Diseño Web',       nota: 9 },
  { id: 2, nombre: 'Matías Romero',    email: 'mati@email.com',   curso: 'JavaScript',       nota: 8 },
  { id: 3, nombre: 'Camila Torres',    email: 'cami@email.com',   curso: 'Node.js',          nota: 7 },
  { id: 4, nombre: 'Santiago Díaz',    email: 'santi@email.com',  curso: 'Bases de Datos',   nota: 10},
  { id: 5, nombre: 'Lucía Fernández',  email: 'luci@email.com',   curso: 'React',            nota: 8 },
  { id: 6, nombre: 'Tomás Gutiérrez',  email: 'tomas@email.com',  curso: 'Diseño Web',       nota: 6 },
];

let nextId = 7;

// ── GET /api/alumnos — todos los alumnos ──────────────
app.get('/api/alumnos', (req, res) => {
  res.json(alumnos);
});

// ── GET /api/alumnos/:id — un alumno ──────────────────
app.get('/api/alumnos/:id', (req, res) => {
  const alumno = alumnos.find(a => a.id === Number(req.params.id));
  if (!alumno) return res.status(404).json({ error: 'Alumno no encontrado' });
  res.json(alumno);
});

// ── POST /api/alumnos — crear alumno ──────────────────
app.post('/api/alumnos', (req, res) => {
  const { nombre, email, curso, nota } = req.body;
  if (!nombre || !email || !curso) {
    return res.status(400).json({ error: 'nombre, email y curso son obligatorios' });
  }
  const nuevo = { id: nextId++, nombre, email, curso, nota: nota ?? 0 };
  alumnos.push(nuevo);
  res.status(201).json(nuevo);
});

// ── DELETE /api/alumnos/:id — eliminar alumno ─────────
app.delete('/api/alumnos/:id', (req, res) => {
  const idx = alumnos.findIndex(a => a.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Alumno no encontrado' });
  const eliminado = alumnos.splice(idx, 1)[0];
  res.json({ mensaje: 'Alumno eliminado', alumno: eliminado });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});