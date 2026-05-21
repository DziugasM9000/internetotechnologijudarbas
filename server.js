const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'movies.json');
const TOKEN = 'slaptazodis';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function read() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8') || '[]');
}
function write(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/movies', (req, res) => {
  let movies = read();
  if (req.query.genre) {
    movies = movies.filter(m => m.genre.toLowerCase().includes(req.query.genre.toLowerCase()));
  }
  res.json(movies);
});

app.post('/api/movies', (req, res) => {
  const { title, genre, rating } = req.body;
  if (!title || !genre || typeof rating !== 'number' || rating < 1 || rating > 10) {
    return res.status(400).json({ error: 'Invalid data' });
  }
  const movies = read();
  const movie = { id: Date.now().toString(), title, genre, rating };
  movies.push(movie);
  write(movies);
  res.status(201).json(movie);
});

app.patch('/api/movies/:id', (req, res) => {
  const movies = read();
  const idx = movies.findIndex(m => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  movies[idx] = { ...movies[idx], ...req.body, id: movies[idx].id };
  write(movies);
  res.json(movies[idx]);
});

app.delete('/api/movies/:id', (req, res) => {
  const movies = read();
  const idx = movies.findIndex(m => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const removed = movies.splice(idx, 1)[0];
  write(movies);
  res.json(removed);
});

app.get('/api/stats', (req, res) => {
  if (req.headers.authorization !== `Bearer ${TOKEN}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const movies = read();
  const avg = movies.length ? movies.reduce((s, m) => s + m.rating, 0) / movies.length : 0;
  res.json({ total: movies.length, averageRating: Number(avg.toFixed(2)) });
});

app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));
