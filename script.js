const STORAGE_KEY = "cinelist_movies_v2";
const API_STORAGE_KEY = "cinelist_omdb_key";

const starterMovies = [
  {
    id: 101,
    movieName: "Interstellar",
    rating: 5,
    watched: true,
    genre: "Sci-Fi",
    year: "2014",
    poster: "https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_SX600.jpg"
  },
  {
    id: 102,
    movieName: "The Dark Knight",
    rating: 5,
    watched: true,
    genre: "Action",
    year: "2008",
    poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX600.jpg"
  },
  {
    id: 103,
    movieName: "Spider-Man: Across the Spider-Verse",
    rating: 5,
    watched: true,
    genre: "Animation",
    year: "2023",
    poster: "https://m.media-amazon.com/images/M/MV5BNThiZjA3MjItZGY5Ni00ZmJhLWEwN2EtOTBlYTA4Y2E0M2ZmXkEyXkFqcGc@._V1_SX600.jpg"
  },
  {
    id: 104,
    movieName: "Inception",
    rating: 4,
    watched: true,
    genre: "Sci-Fi",
    year: "2010",
    poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX600.jpg"
  },
  {
    id: 105,
    movieName: "Dune: Part Two",
    rating: 0,
    watched: false,
    genre: "Sci-Fi",
    year: "2024",
    poster: "https://m.media-amazon.com/images/M/MV5BNTc0YmQxMjEtODI5MC00NjFiLTlkMWUtOGQ5NjFmYWUyZGJhXkEyXkFqcGc@._V1_SX600.jpg"
  }
];

let movies = loadMovies();
let currentFilter = "all";
let currentSort = "rating";
let searchQuery = "";
let toastTimer = null;

const movieForm = document.getElementById("movieForm");
const movieInput = document.getElementById("movieInput");
const genreInput = document.getElementById("genreInput");
const statusInput = document.getElementById("statusInput");
const addBtn = document.getElementById("addBtn");
const toastEl = document.getElementById("toast");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const movieGrid = document.getElementById("movieGrid");
const emptyState = document.getElementById("emptyState");
const filterBtns = document.querySelectorAll(".seg-btn");

const totalCountEl = document.getElementById("totalCount");
const watchedCountEl = document.getElementById("watchedCount");
const wishlistCountEl = document.getElementById("wishlistCount");
const avgRatingEl = document.getElementById("avgRating");
const ratedMetaEl = document.getElementById("ratedMeta");

const apiToggleBtn = document.getElementById("apiToggleBtn");
const apiForm = document.getElementById("apiForm");
const apiKeyInput = document.getElementById("apiKeyInput");

apiKeyInput.value = localStorage.getItem(API_STORAGE_KEY) || "";

function loadMovies() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(starterMovies));
    return [...starterMovies];
  }
  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

function saveMovies() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildFallbackPoster(title, year) {
  const safeTitle = escapeHtml(title.slice(0, 24));
  const safeYear = escapeHtml(year || "Film");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1f1f28"/><stop offset="100%" stop-color="#0d0d12"/></linearGradient></defs><rect width="400" height="600" fill="url(#bg)"/><circle cx="200" cy="240" r="46" fill="rgba(251,191,36,0.12)"/><polygon points="200,214 207,231 225,232 211,244 215,262 200,252 185,262 189,244 175,232 193,231" fill="#fbbf24"/><text x="200" y="336" text-anchor="middle" font-size="21" font-weight="700" fill="#fafafa" font-family="sans-serif">${safeTitle}</text><text x="200" y="368" text-anchor="middle" font-size="15" fill="#71717a" font-family="sans-serif">${safeYear}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function showToast(message, type = "success") {
  clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.className = `toast ${type}`;
  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 3200);
}

async function fetchMovieData(title) {
  const apiKey = localStorage.getItem(API_STORAGE_KEY) || "trilogy";
  try {
    const response = await fetch(`https://www.omdbapi.com/?t=${encodeURIComponent(title)}&apikey=${encodeURIComponent(apiKey)}`);
    if (response.ok) {
      const data = await response.json();
      if (data.Response === "True") {
        const hdPoster = data.Poster && data.Poster !== "N/A"
          ? data.Poster.replace("_SX300", "_SX600")
          : "";
        return {
          movieName: data.Title,
          year: data.Year ? data.Year.slice(0, 4) : "N/A",
          genre: data.Genre ? data.Genre.split(",")[0].trim() : "Drama",
          poster: hdPoster
        };
      }
    }
  } catch {}

  try {
    const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(title)}&entity=movie&limit=1`);
    if (response.ok) {
      const data = await response.json();
      if (data.results && data.results.length > 0) {
        const match = data.results[0];
        return {
          movieName: match.trackName || title,
          year: match.releaseDate ? match.releaseDate.slice(0, 4) : "N/A",
          genre: match.primaryGenreName || "Drama",
          poster: match.artworkUrl100 ? match.artworkUrl100.replace("100x100bb", "600x900bb") : ""
        };
      }
    }
  } catch {}

  return null;
}

async function addMovie(event) {
  event.preventDefault();
  const rawTitle = movieInput.value.trim();
  if (!rawTitle) return;

  const isDuplicateInput = movies.some(
    (m) => m.movieName.toLowerCase() === rawTitle.toLowerCase()
  );
  if (isDuplicateInput) {
    showToast(`"${rawTitle}" is already in your watchlist.`, "error");
    return;
  }

  addBtn.disabled = true;
  addBtn.textContent = "Fetching...";

  const fetched = await fetchMovieData(rawTitle);
  const finalName = fetched ? fetched.movieName : rawTitle;

  const isDuplicateFetched = movies.some(
    (m) => m.movieName.toLowerCase() === finalName.toLowerCase()
  );
  if (isDuplicateFetched) {
    addBtn.disabled = false;
    addBtn.textContent = "Add Film";
    showToast(`"${finalName}" is already in your watchlist.`, "error");
    return;
  }

  const chosenGenre = genreInput.value !== "Auto"
    ? genreInput.value
    : (fetched && fetched.genre ? fetched.genre : "Drama");

  const year = fetched && fetched.year ? fetched.year : String(new Date().getFullYear());
  const poster = fetched && fetched.poster
    ? fetched.poster
    : buildFallbackPoster(finalName, year);

  const newMovie = {
    id: Date.now(),
    movieName: finalName,
    rating: 0,
    watched: statusInput.value === "true",
    genre: chosenGenre,
    year,
    poster
  };

  movies.unshift(newMovie);
  saveMovies();
  renderApp();

  movieForm.reset();
  addBtn.disabled = false;
  addBtn.textContent = "Add Film";
  showToast(`Added "${finalName}" (${year})`, "success");
}

function setRating(id, starValue) {
  const movie = movies.find((m) => m.id === id);
  if (!movie) return;
  movie.rating = movie.rating === starValue ? 0 : starValue;
  saveMovies();
  renderApp();
}

function toggleWatched(id) {
  const index = movies.findIndex((m) => m.id === id);
  if (index === -1) return;

  const [movie] = movies.splice(index, 1);
  movie.watched = !movie.watched;
  movies.unshift(movie);

  currentSort = "custom";
  sortSelect.value = "custom";

  saveMovies();
  renderApp();
  showToast(
    `Moved "${movie.movieName}" to top as ${movie.watched ? "Watched" : "Wishlist"}`,
    "success"
  );
}

function deleteMovie(id) {
  const target = movies.find((m) => m.id === id);
  if (!target) return;
  movies = movies.filter((m) => m.id !== id);
  saveMovies();
  renderApp();
  showToast(`Removed "${target.movieName}"`, "success");
}

function updateStats() {
  const total = movies.length;
  const watched = movies.filter((m) => m.watched).length;
  const wishlist = total - watched;
  const ratedMovies = movies.filter((m) => m.rating > 0);
  const avg = ratedMovies.length
    ? (ratedMovies.reduce((sum, m) => sum + m.rating, 0) / ratedMovies.length).toFixed(1)
    : "0.0";

  totalCountEl.textContent = total;
  watchedCountEl.textContent = watched;
  wishlistCountEl.textContent = wishlist;
  avgRatingEl.textContent = avg;
  ratedMetaEl.textContent = `(${ratedMovies.length})`;
}

function getVisibleMovies() {
  const query = searchQuery.toLowerCase();
  const filtered = movies.filter((movie) => {
    if (currentFilter === "watched" && !movie.watched) return false;
    if (currentFilter === "wishlist" && movie.watched) return false;
    if (!query) return true;
    return (
      movie.movieName.toLowerCase().includes(query) ||
      movie.genre.toLowerCase().includes(query) ||
      String(movie.year).toLowerCase().includes(query)
    );
  });

  if (currentSort === "rating") {
    return [...filtered].sort((a, b) => b.rating - a.rating);
  }
  if (currentSort === "az") {
    return [...filtered].sort((a, b) => a.movieName.localeCompare(b.movieName));
  }
  return filtered;
}

function renderStarSvg(filled) {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
}

function renderMovies() {
  const list = getVisibleMovies();
  movieGrid.innerHTML = "";

  if (list.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  movieGrid.innerHTML = list
    .map((movie) => {
      const fallback = buildFallbackPoster(movie.movieName, movie.year);
      const posterSrc = movie.poster || fallback;

      const starsHtml = [1, 2, 3, 4, 5]
        .map((star) => {
          const isFilled = star <= movie.rating;
          return `<button type="button" class="star-btn ${isFilled ? "active" : ""}" data-action="rate" data-id="${movie.id}" data-star="${star}" aria-label="Rate ${star} stars">${renderStarSvg(isFilled)}</button>`;
        })
        .join("");

      const checkIcon = movie.watched
        ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
        : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;

      return `
        <article class="film-card">
          <div class="poster-stage">
            <img src="${escapeHtml(posterSrc)}" alt="${escapeHtml(movie.movieName)}" loading="lazy" data-fallback="${escapeHtml(fallback)}">
            <div class="poster-scrim"></div>
            <div class="poster-top">
              <span class="pill-meta">${escapeHtml(movie.year || "N/A")}</span>
              <span class="pill-status ${movie.watched ? "watched" : "wishlist"}">
                ${movie.watched ? "Watched" : "Wishlist"}
              </span>
            </div>
          </div>

          <div class="card-content">
            <div class="film-heading">
              <h2 class="film-title" title="${escapeHtml(movie.movieName)}">${escapeHtml(movie.movieName)}</h2>
              <span class="film-sub">${escapeHtml(movie.genre)}</span>
            </div>

            <div class="rating-bar">
              <div class="star-group" role="group" aria-label="Rate ${escapeHtml(movie.movieName)}">
                ${starsHtml}
              </div>
              <span class="score-tag">${movie.rating > 0 ? `${movie.rating}.0` : "Rate"}</span>
            </div>

            <div class="card-footer">
              <button type="button" class="btn-status ${movie.watched ? "is-watched" : ""}" data-action="toggle" data-id="${movie.id}">
                ${checkIcon}
                <span>${movie.watched ? "Watched" : "Mark Watched"}</span>
              </button>
              <button type="button" class="btn-remove" data-action="delete" data-id="${movie.id}" aria-label="Delete ${escapeHtml(movie.movieName)}" title="Remove film">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                  <path d="M10 11v6"></path>
                  <path d="M14 11v6"></path>
                </svg>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  movieGrid.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      if (img.src !== img.dataset.fallback) {
        img.src = img.dataset.fallback;
      }
    }, { once: true });
  });
}

function renderApp() {
  updateStats();
  renderMovies();
}

movieForm.addEventListener("submit", addMovie);

searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value.trim();
  renderMovies();
});

sortSelect.addEventListener("change", (event) => {
  currentSort = event.target.value;
  renderMovies();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderMovies();
  });
});

movieGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "rate") {
    setRating(id, Number(button.dataset.star));
  } else if (action === "toggle") {
    toggleWatched(id);
  } else if (action === "delete") {
    deleteMovie(id);
  }
});

apiToggleBtn.addEventListener("click", () => {
  apiForm.classList.toggle("hidden");
});

apiForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const key = apiKeyInput.value.trim();
  if (key) {
    localStorage.setItem(API_STORAGE_KEY, key);
    showToast("OMDb API key saved", "success");
  } else {
    localStorage.removeItem(API_STORAGE_KEY);
    showToast("Cleared OMDb key — fallback active", "success");
  }
  apiForm.classList.add("hidden");
});

renderApp();
