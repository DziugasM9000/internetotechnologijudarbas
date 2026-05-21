const TOKEN = 'slaptazodis';

async function loadMovies() {
  
  const genre = document.getElementById('filter').value.trim();
  const url = genre ? `/api/movies?genre=${encodeURIComponent(genre)}` : '/api/movies';
  const movies = await fetch(url).then(r => r.json());
  const list = document.getElementById('list');
  if (movies.length === 0) {
    list.innerHTML = '<p class="text-muted">No movies yet.</p>';
    return;
  }
  list.innerHTML = movies.map(m => `
    <div class="border rounded p-2 mb-2 d-flex justify-content-between align-items-center">
      <div>
        <strong>${m.title}</strong> <span class="badge bg-secondary">${m.genre}</span>
        <span class="badge bg-warning text-dark">★ ${m.rating}</span>
      </div>
      <div>
        <button class="btn btn-sm btn-outline-primary" onclick="editMovie('${m.id}', ${m.rating})">Edit rating</button>
        <button class="btn btn-sm btn-outline-danger" onclick="deleteMovie('${m.id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

document.getElementById('addForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    title: document.getElementById('title').value.trim(),
    genre: document.getElementById('genre').value.trim(),
    rating: parseInt(document.getElementById('rating').value, 10)
  };
  const res = await fetch('/api/movies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  const msg = document.getElementById('msg');
  if (!res.ok) {
    msg.textContent = data.error;
    msg.className = 'small mt-2 text-danger';
  } else {
    msg.textContent = 'Added!';
    msg.className = 'small mt-2 text-success';
    e.target.reset();
    loadMovies();
  }
});

async function editMovie(id, currentRating) {
  const newRating = prompt('New rating (1-10):', currentRating);
  if (newRating === null) return;
  const rating = parseInt(newRating, 10);
  if (isNaN(rating) || rating < 1 || rating > 10) return alert('Invalid rating');
  await fetch(`/api/movies/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rating })
  });
  loadMovies();
}

async function deleteMovie(id) {
  if (!confirm('Delete this movie?')) return;
  await fetch(`/api/movies/${id}`, { method: 'DELETE' });
  loadMovies();
}

document.getElementById('statsBtn').addEventListener('click', async () => {
  const res = await fetch('/api/stats', { headers: { 'Authorization': `Bearer ${TOKEN}` } });
  const data = await res.json();
  document.getElementById('statsBody').innerHTML = res.ok
    ? `<p>Total movies: <strong>${data.total}</strong></p><p>Average rating: <strong>${data.averageRating}</strong></p>`
    : `<p class="text-danger">${data.error}</p>`;
  new bootstrap.Modal(document.getElementById('statsModal')).show();
});

document.getElementById('filter').addEventListener('input', loadMovies);

loadMovies();
