
console.log("CineVerse loaded ");

const apiKey = "5ba22590f19c7fdab087903199bfee85";
const API_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1YmEyMjU5MGYxOWM3ZmRhYjA4NzkwMzE5OWJmZWU4NSIsIm5iZiI6MTc1NzMzNDEyOS4yMzEsInN1YiI6IjY4YmVjYTcxZGM5Mzk1MDc1ZjhjZjIxNyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.hFwcYilySDymq59iwDo3RIelG0AkHCiOLQEXTV08U4M";

const headerOptions = {
  accept: "application/json",
  Authorization: `Bearer ${API_TOKEN}`,
};

let activeGenreId = null;

/*  PARTICLE GENERATOR   */

function createParticles() {
  const container = document.getElementById("particles");
  if (!container) return;
  for (let i = 0; i < 30; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      bottom: ${Math.random() * 20}%;
      width: ${Math.random() * 3 + 1}px;
      height: ${Math.random() * 3 + 1}px;
      animation-duration: ${Math.random() * 8 + 6}s;
      animation-delay: ${Math.random() * 5}s;
      opacity: ${Math.random() * 0.5 + 0.1};
    `;
    container.appendChild(p);
  }
}

/*   FETCH GENRES        */

function getMovieGenres() {
  fetch("https://api.themoviedb.org/3/genre/movie/list", {
    method: "GET",
    headers: headerOptions,
  })
    .then((res) => {
      if (!res.ok) throw new Error(`Status: ${res.status}`);
      return res.json();
    })
    .then((data) => {
      const genres = data.genres;
      const container = document.getElementById("genresListContainer");
      if (!container) return;

      container.innerHTML = "";
      genres.forEach((genre, index) => {
        const btn = document.createElement("button");
        btn.innerHTML = `<span>${genre.name}</span>`;
        btn.style.animationDelay = `${index * 0.04}s`;
        btn.onclick = () => selectGenre(genre.id, genre.name, btn);
        container.appendChild(btn);
      });

      // Auto-select first

      if (genres.length > 0) {
        const firstBtn = container.querySelector("button");
        selectGenre(genres[0].id, genres[0].name, firstBtn);
      }
    })
    .catch((err) => console.error("Genre fetch error:", err));
}

/*   SELECT GENRE        */

function selectGenre(id, name, btn) {
  // Update active button
  document.querySelectorAll("#genresListContainer > button").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");

  // Update active genre bar
  const nameEl = document.getElementById("activeGenreName");
  if (nameEl) {
    nameEl.style.opacity = "0";
    nameEl.style.transform = "translateY(-6px)";
    setTimeout(() => {
      nameEl.textContent = name;
      nameEl.style.transition = "all 0.3s ease";
      nameEl.style.opacity = "1";
      nameEl.style.transform = "translateY(0)";
    }, 150);
  }

  activeGenreId = id;
  getMovieByGenres(id);
}

/*   FETCH MOVIES        */

function getMovieByGenres(id) {
  const container = document.getElementById("genresMoviesList");
  if (!container) return;

  // Show loading

  container.innerHTML = `
    <div class="loading-state">
      <div class="spinner"></div>
      <p>Movies load ho rahi hain…</p>
    </div>
  `;

  fetch(
    `https://api.themoviedb.org/3/discover/movie?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc&with_genres=${id}`,
    { method: "GET", headers: headerOptions }
  )
    .then((res) => {
      if (!res.ok) throw new Error(`Status: ${res.status}`);
      return res.json();
    })
    .then((data) => {
      const movies = data.results;
      if (!movies.length) {
        container.innerHTML = `<div class="loading-state"><p>Koi movie nahi mili 😕</p></div>`;
        return;
      }

      container.innerHTML = "";
      movies.forEach((movie, index) => {
        const posterPath = movie.poster_path
          ? `https://image.tmdb.org/t/p/w342${movie.poster_path}`
          : "https://via.placeholder.com/342x513/141b28/7a8499?text=No+Poster";

        const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";

        const card = document.createElement("div");
        card.className = "movie-card";
        card.style.animationDelay = `${index * 0.05}s`;
        card.innerHTML = `
          <a href="movies-details.html?id=${movie.id}">
            <div class="movie-card__poster-wrap">
              <img src="${posterPath}" alt="${movie.title}" loading="lazy"/>
              <div class="movie-card__rating">⭐ ${rating}</div>
              <div class="movie-card__overlay">
                <div class="movie-card__play">▶</div>
              </div>
            </div>
            <div class="movie-card__info">
              <div class="movie-card__title">${movie.title}</div>
              <p class="movie-card__overview">${movie.overview || "Overview available nahi hai."}</p>
            </div>
          </a>
        `;
        container.appendChild(card);
      });
    })
    .catch((err) => {
      console.error("Movie fetch error:", err);
      if (container) {
        container.innerHTML = `<div class="loading-state"><p>Kuch galat ho gaya. Dobara try karein.</p></div>`;
      }
    });
}

/*   MOVIE DETAILS       */

function getMoviesDetails(movies_id) {
  fetch(`https://api.themoviedb.org/3/movie/${movies_id}`, {
    method: "GET",
    headers: headerOptions,
  })
    .then((res) => {
      if (!res.ok) throw new Error(`Status: ${res.status}`);
      return res.json();
    })
    .then((details) => {
      console.log("Movie Details:", details);
    })
    .catch((err) => console.error(err));
}

/*     PAGE LOAD         */

window.addEventListener("DOMContentLoaded", () => {
  createParticles();

  const urlParams = new URLSearchParams(window.location.search);
  const movieId = urlParams.get("id");

  if (movieId) {
    getMoviesDetails(movieId);
  } else {
    getMovieGenres();
  }
});