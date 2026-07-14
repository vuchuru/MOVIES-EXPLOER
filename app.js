const DEFAULT_API_KEY = "trilogy";
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const apiKeyInput = document.getElementById("api-key-input");
const searchButton = document.getElementById("search-button");
const resultsContainer = document.getElementById("results");
const statusElement = document.getElementById("status");
const trailerContainer = document.getElementById("trailer-container");
const animeResultsContainer = document.getElementById("anime-results");

const animeLibrary = [
  {
    title: "Naruto",
    rating: "8.7",
    episodes: 220,
    seasons: 5,
    currentSeason: 5,
    currentEpisode: 220,
    genre: "Adventure",
    comments: ["Classic action and growth", "Excellent character arcs"],
    gradient: "linear-gradient(135deg, #f97316, #ef4444)"
  },
  {
    title: "Attack on Titan",
    rating: "9.1",
    episodes: 94,
    seasons: 4,
    currentSeason: 4,
    currentEpisode: 94,
    genre: "Dark Fantasy",
    comments: ["Amazing suspense", "Very emotional finale"],
    gradient: "linear-gradient(135deg, #0f766e, #1d4ed8)"
  },
  {
    title: "Spy x Family",
    rating: "8.9",
    episodes: 37,
    seasons: 2,
    currentSeason: 2,
    currentEpisode: 37,
    genre: "Comedy",
    comments: ["Heartwarming and funny", "Great family chemistry"],
    gradient: "linear-gradient(135deg, #7c3aed, #ec4899)"
  }
];

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  handleSearch();
});

searchButton.addEventListener("click", (event) => {
  event.preventDefault();
  handleSearch();
});

renderAnime();

async function handleSearch() {
  const query = searchInput.value.trim();
  if (!query) {
    showStatus("Please enter a movie title.");
    return;
  }

  const apiKey = apiKeyInput.value.trim() || DEFAULT_API_KEY;
  showStatus(`Searching for “${query}”...`);
  resultsContainer.innerHTML = "";

  try {
    const response = await fetch(
      `https://www.omdbapi.com/?apikey=${apiKey}&s=${encodeURIComponent(query)}`
    );
    const data = await response.json();

    if (data.Response === "False") {
      throw new Error(data.Error || "No movies matched your search.");
    }

    renderMovies(data.Search);
    showStatus(`Showing ${data.Search.length} result(s) for “${query}”.`);
  } catch (error) {
    const demoMovies = [
      { Title: query, Year: "2024", Type: "movie", Poster: "" },
      { Title: `${query} Highlights`, Year: "2023", Type: "movie", Poster: "" },
      { Title: `${query} Special`, Year: "2022", Type: "movie", Poster: "" }
    ];

    renderMovies(demoMovies);
    showStatus(`Showing demo results for “${query}” while the movie API is unavailable.`);
  }
}

function renderMovies(movies) {
  if (!movies || movies.length === 0) {
    resultsContainer.innerHTML = '<p class="empty-state">No results found.</p>';
    return;
  }

  const cards = movies
    .map(
      (movie) => {
        const posterUrl = movie.Poster && movie.Poster !== "N/A"
          ? movie.Poster
          : "assets/poster-placeholder.png";

        return `
          <article class="movie-card" data-title="${movie.Title}">
            <img
              src="${posterUrl}"
              alt="${movie.Title} poster"
              onerror="this.onerror=null; this.src='assets/poster-placeholder.png';"
            />
            <div class="movie-info">
              <h2>${movie.Title}</h2>
              <p><strong>Year:</strong> ${movie.Year}</p>
              <p><strong>Type:</strong> ${movie.Type}</p>
            </div>
          </article>
        `;
      }
    )
    .join("");

  resultsContainer.innerHTML = cards;

  document.querySelectorAll(".movie-card").forEach((card) => {
    card.addEventListener("click", () => {
      const title = card.getAttribute("data-title");
      showTrailer(title);
    });
  });
}

function showTrailer(title) {
  const trailerUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} official trailer`)}`;
  trailerContainer.innerHTML = `
    <div>
      <p>Watch trailer for <strong>${title}</strong></p>
      <a class="trailer-link" href="${trailerUrl}" target="_blank" rel="noopener noreferrer">Open YouTube trailer</a>
    </div>
  `;
}

function renderAnime() {
  if (!animeResultsContainer) {
    return;
  }

  animeResultsContainer.innerHTML = animeLibrary
    .map(
      (anime) => `
        <article class="anime-card" data-url="https://anikoto.to/" data-title="${anime.title}">
          <a href="https://anikoto.to/" target="_blank" rel="noopener noreferrer" class="anime-link" aria-label="Watch ${anime.title} on Anikoto"></a>
          <div class="anime-poster" style="background: ${anime.gradient};">
            <span>${anime.title}</span>
          </div>
          <div class="anime-info">
            <h3>${anime.title}</h3>
            <p><strong>Rating:</strong> ${anime.rating}/10</p>
            <p><strong>Total Episodes:</strong> ${anime.episodes}</p>
            <p><strong>Total Seasons:</strong> ${anime.seasons}</p>
            <p><strong>Genre:</strong> ${anime.genre}</p>
            <div class="comments">
              <h4>Comments</h4>
              <ul>
                ${anime.comments.map((comment) => `<li>${comment}</li>`).join("")}
              </ul>
            </div>
          </div>
          <div class="anime-footer">
            <span>Season: ${anime.currentSeason}</span>
            <span>Episode: ${anime.currentEpisode}</span>
          </div>
        </article>
      `
    )
    .join("");

  document.querySelectorAll(".anime-card").forEach((card) => {
    const link = card.querySelector(".anime-link");
    if (link) {
      card.addEventListener("click", (event) => {
        event.preventDefault();
        link.click();
      });
    }
  });
}

function showStatus(message) {
  statusElement.textContent = message;
}
