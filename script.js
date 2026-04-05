const API_KEY = "5ce2ef2d7c461dea5b4e04900d1c561e";
const BASE = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w500";
const BG = "https://image.tmdb.org/t/p/original";

// ─── THEME ───
function applyTheme(theme) {
  const html = document.documentElement;
  const darkBtn = document.getElementById("t-dark");
  const lightBtn = document.getElementById("t-light");
  if (theme === "light") {
    html.classList.add("light");
    darkBtn.classList.remove("active");
    lightBtn.classList.add("active");
  } else {
    html.classList.remove("light");
    darkBtn.classList.add("active");
    lightBtn.classList.remove("active");
  }
  try {
    localStorage.setItem("cm-theme", theme);
  } catch (e) { }
}

function toggleTheme() {
  const isLight = document.documentElement.classList.contains("light");
  applyTheme(isLight ? "dark" : "light");
}

// Init theme from saved preference
try {
  const saved = localStorage.getItem("cm-theme");
  if (saved) applyTheme(saved);
} catch (e) { }

// ─── GENRE LABELS ───
const GENRE_LABELS = {
  trending: "Trending Now",
  28: "Action",
  18: "Drama",
  10749: "Romance",
  35: "Comedy",
  27: "Horror",
  878: "Sci-Fi",
  16: "Animation",
  12: "Adventure",
  53: "Thriller",
  14: "Fantasy",
  80: "Crime",
  10751: "Family",
  36: "History",
  10402: "Music",
  9648: "Mystery",
};

async function selectGenre(el, genreId) {
  // Update active tag
  document
    .querySelectorAll(".genre-tag")
    .forEach((t) => t.classList.remove("active"));
  el.classList.add("active");

  // Clear search
  document.getElementById("searchInput").value = "";

  // Update label
  const label = GENRE_LABELS[genreId] || "";
  const h2 = document.querySelector(".hero-label-h2");
  if (h2) h2.innerHTML = `<span class="accent-line">${label}</span>`;

  const sub = document.querySelector(".hero-label-sub");
  if (sub) sub.textContent = "Recommended for you";

  const pill = document.querySelector(".section-pill");
  if (pill) pill.textContent = "Genre Discovery";

  // Show skeletons
  document.getElementById("movies").innerHTML = Array(12)
    .fill('<div class="skeleton"></div>')
    .join("");

  let movies = [];
  if (genreId === "trending") {
    const res = await fetch(`${BASE}/trending/movie/week?api_key=${API_KEY}`);
    const data = await res.json();
    movies = data.results;
    const h2 = document.querySelector(".hero-label-h2");
    if (h2) h2.innerHTML = `<span class="accent-line">Trending</span> Now`;
    const sub = document.querySelector(".hero-label-sub");
    if (sub) sub.textContent = "This Week's Top Picks";
    const pill = document.querySelector(".section-pill");
    if (pill) pill.textContent = "Now Showing";
  } else {
    const res = await fetch(
      `${BASE}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&sort_by=popularity.desc`,
    );
    const data = await res.json();
    movies = data.results;
  }
  showMovies(movies);
}

window.onload = async () => {
  const res = await fetch(`${BASE}/trending/movie/week?api_key=${API_KEY}`);
  const data = await res.json();
  showMovies(data.results);
};

function showMovies(movies) {
  const container = document.getElementById("movies");
  container.innerHTML = "";

  if (!movies || movies.length === 0) {
    container.innerHTML = `
      <div class="empty">
        <div class="em-icon">🎬</div>
        <h3>No films found</h3>
        <p>Try a different search term</p>
      </div>`;
    return;
  }

  movies.forEach((m, i) => {
    if (!m.poster_path) return;
    const div = document.createElement("div");
    div.classList.add("movie");
    div.style.animationDelay = `${i * 0.04}s`;

    div.innerHTML = `
      <img src="${IMG + m.poster_path}" loading="lazy" alt="${m.title}">
      <div class="card-overlay">
        <div class="card-title">${m.title}</div>
        <div class="card-meta">
          <span class="card-rating">★ ${m.vote_average?.toFixed(1)}</span>
          <span>${m.release_date?.slice(0, 4) || ""}</span>
        </div>
        <button class="card-trailer-btn" data-id="${m.id}" title="Watch Trailer">
          <span class="ct-icon">▶</span> Trailer
        </button>
      </div>
      <div class="play-btn">▶</div>
    `;
    div.onclick = () => getDetails(m.id);
    container.appendChild(div);
    // Trailer button — opens modal then scrolls to trailer
    div.querySelector('.card-trailer-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      getDetails(m.id, true);
    });
  });
}

async function searchMovies() {
  const q = document.getElementById("searchInput").value.trim();
  if (!q) return;

  // Deactivate genre tags
  document
    .querySelectorAll(".genre-tag")
    .forEach((t) => t.classList.remove("active"));

  document.getElementById("movies").innerHTML = Array(8)
    .fill('<div class="skeleton"></div>')
    .join("");
  const h2 = document.querySelector(".hero-label-h2");
  if (h2) h2.innerHTML = `Results for <span class="accent-line">"${q}"</span>`;
  const sub = document.querySelector(".hero-label-sub");
  if (sub) sub.textContent = "Is this what you're looking for?";
  const pill = document.querySelector(".section-pill");
  if (pill) pill.textContent = "Search Results";

  const res = await fetch(
    `${BASE}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(q)}`,
  );
  const data = await res.json();
  showMovies(data.results);
}

async function getDetails(id, jumpToTrailer = false) {
  const [mRes, vRes] = await Promise.all([
    fetch(`${BASE}/movie/${id}?api_key=${API_KEY}`),
    fetch(`${BASE}/movie/${id}/videos?api_key=${API_KEY}`),
  ]);
  const movie = await mRes.json();
  const vids = await vRes.json();
  openModal(movie, vids.results, jumpToTrailer);
}

function openModal(m, videos, jumpToTrailer = false) {
  document.getElementById("modal").classList.add("open");
  document.body.style.overflow = "hidden";

  document.getElementById("m-banner").style.backgroundImage =
    `url(${BG + m.backdrop_path})`;
  document.getElementById("m-poster").src = IMG + m.poster_path;
  document.getElementById("m-title").textContent = m.title;
  document.getElementById("m-tagline").textContent = m.tagline || "";
  document.getElementById("m-overview").textContent = m.overview;

  const badges = document.getElementById("m-badges");
  badges.innerHTML = `
    <span class="badge badge-rating">★ ${m.vote_average?.toFixed(1)}</span>
    <span class="badge badge-date">📅 ${m.release_date?.slice(0, 4)}</span>
    ${m.runtime ? `<span class="badge badge-runtime">⏱ ${m.runtime} min</span>` : ""}
    ${(m.genres || []).map((g) => `<span class="badge badge-genre">${g.name}</span>`).join("")}
  `;

  const trailer = videos?.find(
    (v) => v.type === "Trailer" && v.site === "YouTube",
  );

  const trailerContainer = document.getElementById("m-trailer");
  if (trailer) {
    trailerContainer.innerHTML = `<iframe src="https://www.youtube.com/embed/${trailer.key}?autoplay=0" allowfullscreen></iframe>`;
    // Add YouTube link at the bottom
    const ytBtn = document.createElement("a");
    ytBtn.href = `https://www.youtube.com/watch?v=${trailer.key}`;
    ytBtn.target = "_blank";
    ytBtn.classList.add("btn-youtube");
    ytBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg> Watch on YouTube`;
    trailerContainer.appendChild(ytBtn);
  } else {
    trailerContainer.innerHTML = `<div class="no-trailer">No trailer available for this title.</div>`;
  }

  if (jumpToTrailer) {
    setTimeout(() => {
      const trailerSection = document.querySelector(".m-trailer");
      if (trailerSection) trailerSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 400);
  } else {
    document.querySelector(".modal-box").scrollTop = 0;
  }
}

function closeModal() {
  document.getElementById("modal").classList.remove("open");
  document.getElementById("m-trailer").innerHTML = "";
  document.body.style.overflow = "";
}

function handleBackdrop(e) {
  if (e.target === document.getElementById("modal")) closeModal();
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});
