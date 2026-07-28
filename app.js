/* ============================================
   BUSCA FILMES — Application Logic (Fixed DOM Init)
   ============================================ */

;(function () {
  'use strict';

  /* ──────────────────────────────────────────
     1. CONFIGURATION & TRANSLATIONS
     ────────────────────────────────────────── */
  const CONFIG = {
    API_KEY: 'trilogy',
    BASE_URL: 'https://www.omdbapi.com/',
    DEBOUNCE_MS: 450,
    TOAST_DURATION_MS: 3000,
    RESULTS_PER_PAGE: 10,
    STORAGE_KEY_FAVS: 'buscaFilmes_favorites',
    STORAGE_KEY_THEME: 'buscaFilmes_theme',
    STORAGE_KEY_LANG: 'buscaFilmes_lang',
  };

  const plotTranslationCache = {};

  const GENRES = [
    {
      id: 'trending',
      pt: '🔥 Lançamentos & Recentes',
      en: '🔥 New & Recent Hits',
      queries: ['Deadpool & Wolverine', 'Dune: Part Two', 'Oppenheimer', 'Avatar: The Way of Water', 'Top Gun: Maverick']
    },
    {
      id: 'popular',
      pt: '✨ Mais Conhecidos & Destaques',
      en: '✨ Popular Classics & Hits',
      queries: ['The Avengers', 'Avengers: Endgame', 'Spider-Man 2', 'The Dark Knight', 'The Matrix']
    },
    {
      id: 'action',
      pt: '💥 Ação',
      en: '💥 Action',
      queries: ['John Wick', 'Fast & Furious', 'Top Gun: Maverick', 'Mission: Impossible', 'Gladiator']
    },
    {
      id: 'comedy',
      pt: '🎭 Comédia',
      en: '🎭 Comedy',
      queries: ['Barbie', 'Deadpool', 'Shrek', 'The Hangover', 'Knives Out']
    },
    {
      id: 'scifi',
      pt: '🚀 Ficção Científica',
      en: '🚀 Sci-Fi',
      queries: ['Interstellar', 'The Matrix', 'Dune', 'Avatar', 'Inception']
    },
    {
      id: 'horror',
      pt: '👻 Terror',
      en: '👻 Horror',
      queries: ['The Conjuring', 'A Quiet Place', 'Alien', 'Scream', 'IT']
    },
    {
      id: 'animation',
      pt: '🍿 Animação',
      en: '🍿 Animation',
      queries: ['Inside Out 2', 'Spider-Man: Into the Spider-Verse', 'Shrek', 'Despicable Me 4', 'Toy Story']
    },
    {
      id: 'romance',
      pt: '💖 Romance',
      en: '💖 Romance',
      queries: ['La La Land', 'Titanic', 'Anyone But You', 'The Notebook']
    },
  ];

  const I18N = {
    pt: {
      pageTitle: 'Busca Filmes — Descubra e explore seus filmes favoritos',
      logoText: 'Busca Filmes',
      searchPlaceholder: 'Buscar filmes, séries, documentários...',
      searchAriaLabel: 'Buscar filmes',
      clearAriaLabel: 'Limpar busca',
      themeToggleTitle: 'Alternar tema claro/escuro',
      langToggleTitle: 'Alternar idioma / Switch language',
      langLabel: '🌐 PT',
      heroTitle: 'Explore o mundo<br>do cinema',
      heroSubtitle: 'Pesquise por qualquer filme, série ou documentário. Veja avaliações, detalhes do elenco e salve seus favoritos.',
      tabResults: 'Resultados',
      tabFavorites: 'Favoritos',
      resultsFor: 'resultado(s) para',
      viewDetails: 'Ver detalhes →',
      addFav: 'Adicionar aos favoritos',
      removeFav: 'Remover dos favoritos',
      inFav: '★ Nos favoritos',
      addFavModal: '☆ Adicionar aos favoritos',
      favAdded: 'adicionado aos favoritos',
      favRemoved: 'removido dos favoritos',
      noFavsTitle: 'Nenhum favorito ainda',
      noFavsText: 'Pesquise filmes e clique na estrela para salvar aqui.',
      noResultsTitle: 'Nenhum resultado',
      noResultsText: 'Tente buscar com outros termos ou selecione uma categoria.',
      loadingDetails: 'Carregando detalhes...',
      errorLoadingDetails: 'Não foi possível obter os detalhes deste filme.',
      synopsis: 'Sinopse',
      info: 'Informações',
      director: 'Diretor',
      writer: 'Roteiro',
      actors: 'Elenco',
      genre: 'Gênero',
      language: 'Idioma',
      country: 'País',
      awards: 'Prêmios',
      boxOffice: 'Bilheteria',
      typeMovie: 'Filme',
      typeSeries: 'Série',
      typeEpisode: 'Episódio',
      typeGame: 'Jogo',
      footerText: 'Feito por Matheus Moreira',
      prevPage: 'Página anterior',
      nextPage: 'Próxima página',
      translating: 'Traduzindo sinopse...',
    },
    en: {
      pageTitle: 'Movie Finder — Discover and explore your favorite movies',
      logoText: 'Movie Finder',
      searchPlaceholder: 'Search movies, series, documentaries...',
      searchAriaLabel: 'Search movies',
      clearAriaLabel: 'Clear search',
      themeToggleTitle: 'Toggle light/dark theme',
      langToggleTitle: 'Switch language / Alternar idioma',
      langLabel: '🌐 EN',
      heroTitle: 'Explore the world<br>of cinema',
      heroSubtitle: 'Search for any movie, series, or documentary. Check ratings, cast details, and save your favorites.',
      tabResults: 'Results',
      tabFavorites: 'Favorites',
      resultsFor: 'result(s) for',
      viewDetails: 'View details →',
      addFav: 'Add to favorites',
      removeFav: 'Remove from favorites',
      inFav: '★ In favorites',
      addFavModal: '☆ Add to favorites',
      favAdded: 'added to favorites',
      favRemoved: 'removed from favorites',
      noFavsTitle: 'No favorites yet',
      noFavsText: 'Search for movies and click the star to save them here.',
      noResultsTitle: 'No results found',
      noResultsText: 'Try searching with different terms or choose a category.',
      loadingDetails: 'Loading details...',
      errorLoadingDetails: 'Could not load details for this movie.',
      synopsis: 'Synopsis',
      info: 'Information',
      director: 'Director',
      writer: 'Writer',
      actors: 'Cast',
      genre: 'Genre',
      language: 'Language',
      country: 'Country',
      awards: 'Awards',
      boxOffice: 'Box Office',
      typeMovie: 'Movie',
      typeSeries: 'Series',
      typeEpisode: 'Episode',
      typeGame: 'Game',
      footerText: 'Made by Matheus Moreira',
      prevPage: 'Previous page',
      nextPage: 'Next page',
      translating: 'Translating plot...',
    }
  };

  const SEARCH_TRANSLATIONS = {
    'vingadores': 'Avengers',
    'os vingadores': 'Avengers',
    'homem de ferro': 'Iron Man',
    'homem-ferro': 'Iron Man',
    'homem aranha': 'Spider-Man',
    'homem-aranha': 'Spider-Man',
    'capitão américa': 'Captain America',
    'capitao america': 'Captain America',
    'liga da justiça': 'Justice League',
    'liga da jusctica': 'Justice League',
    'esquadrão suicida': 'Suicide Squad',
    'esquadrao suicida': 'Suicide Squad',
    'quarteto fantástico': 'Fantastic Four',
    'quarteto fantastico': 'Fantastic Four',
    'guardiões da galáxia': 'Guardians of the Galaxy',
    'guardioes da galaxia': 'Guardians of the Galaxy',
    'pantera negra': 'Black Panther',
    'doutor estranho': 'Doctor Strange',
    'velozes e furiosos': 'Fast & Furious',
    'velozes & furiosos': 'Fast & Furious',
    'guerra nas estrelas': 'Star Wars',
    'senhor dos anéis': 'Lord of the Rings',
    'senhor dos aneis': 'Lord of the Rings',
    'de volta para o futuro': 'Back to the Future',
    'jogos vorazes': 'The Hunger Games',
    'piratas do caribe': 'Pirates of the Caribbean',
    'o poderoso chefão': 'The Godfather',
    'o poderoso chefao': 'The Godfather',
    'bastardos inglórios': 'Inglourious Basterds',
    'bastardos inglorios': 'Inglourious Basterds',
    'coringa': 'Joker',
    'batman': 'Batman',
    'superman': 'Superman',
    'super-homem': 'Superman',
    'super homem': 'Superman',
    'mulher maravilha': 'Wonder Woman',
    'mulher-maravilha': 'Wonder Woman',
    'carros': 'Cars',
    'toy story': 'Toy Story',
    'jurassic park': 'Jurassic Park',
    'parque dos dinossauros': 'Jurassic Park',
    'exterminador do futuro': 'Terminator',
    'o exterminador do futuro': 'Terminator',
    'transformers': 'Transformers',
    'matrix': 'Matrix',
    'harry potter': 'Harry Potter',
    'homem formiga': 'Ant-Man',
    'homem-formiga': 'Ant-Man',
    'aquaman': 'Aquaman',
    'flash': 'The Flash',
    'avatar': 'Avatar',
    'gladiador': 'Gladiator',
    'titanic': 'Titanic',
    'corra': 'Get Out',
    'divertida mente': 'Inside Out',
    'divertidamente': 'Inside Out',
    'procurando nemo': 'Finding Nemo',
    'o rei leão': 'The Lion King',
    'rei leao': 'The Lion King',
    'rei leão': 'The Lion King',
    'a bela e a fera': 'Beauty and the Beast',
    'frozen': 'Frozen',
    'moana': 'Moana',
    'viva': 'Coco',
    'shrek': 'Shrek',
    'como treinar o seu dragão': 'How to Train Your Dragon',
    'meu malvado favorito': 'Despicable Me',
    'os incríveis': 'The Incredibles',
    'os incriveis': 'The Incredibles',
    'detona ralph': 'Wreck-It Ralph',
    'monstros s.a.': 'Monsters, Inc.',
  };

  const GENRE_MAP_PT = {
    'Action': 'Ação',
    'Adventure': 'Aventura',
    'Animation': 'Animação',
    'Biography': 'Biografia',
    'Comedy': 'Comédia',
    'Crime': 'Crime',
    'Documentary': 'Documentário',
    'Drama': 'Drama',
    'Family': 'Família',
    'Fantasy': 'Fantasia',
    'Film-Noir': 'Cinema Noir',
    'History': 'História',
    'Horror': 'Terror',
    'Music': 'Música',
    'Musical': 'Musical',
    'Mystery': 'Mistério',
    'Romance': 'Romance',
    'Sci-Fi': 'Ficção Científica',
    'Sport': 'Esporte',
    'Superhero': 'Super-herói',
    'Thriller': 'Suspense',
    'War': 'Guerra',
    'Western': 'Faroeste',
  };

  const COUNTRY_MAP_PT = {
    'United States': 'Estados Unidos',
    'United Kingdom': 'Reino Unido',
    'Canada': 'Canadá',
    'France': 'França',
    'Germany': 'Alemanha',
    'Japan': 'Japão',
    'Spain': 'Espanha',
    'Italy': 'Itália',
    'Australia': 'Austrália',
    'Brazil': 'Brasil',
    'Mexico': 'México',
    'China': 'China',
    'South Korea': 'Coreia do Sul',
    'India': 'Índia',
    'New Zealand': 'Nova Zelândia',
  };

  const LANG_MAP_PT = {
    'English': 'Inglês',
    'Spanish': 'Espanhol',
    'French': 'Francês',
    'German': 'Alemão',
    'Japanese': 'Japonês',
    'Portuguese': 'Português',
    'Italian': 'Italiano',
    'Chinese': 'Chinês',
    'Korean': 'Coreano',
    'Russian': 'Russo',
    'Latin': 'Latim',
    'Hindi': 'Híndi',
  };

  /* ──────────────────────────────────────────
     2. APPLICATION STATE
     ────────────────────────────────────────── */
  const state = {
    lang: 'pt',
    query: '',
    activeGenreId: 'trending',
    currentPage: 1,
    totalResults: 0,
    results: [],
    favorites: [],
    activeTab: 'results',
    isLoading: false,
    selectedMovieId: null,
  };

  /* ──────────────────────────────────────────
     3. DOM REFERENCES (Lazy initialized)
     ────────────────────────────────────────── */
  let DOM = {};

  function initDOM() {
    DOM = {
      pageTitle:           document.getElementById('page-title'),
      logoText:            document.getElementById('logo-text'),
      searchInput:         document.getElementById('search-input'),
      searchClear:         document.getElementById('search-clear'),
      langToggle:          document.getElementById('lang-toggle'),
      themeToggle:         document.getElementById('theme-toggle'),
      heroSection:         document.getElementById('hero-section'),
      heroTitle:           document.getElementById('hero-title'),
      heroSubtitle:        document.getElementById('hero-subtitle'),
      genreSection:        document.getElementById('genre-section'),
      genreBar:            document.getElementById('genre-bar'),
      sectionHeader:       document.getElementById('section-header'),
      tabResults:          document.getElementById('tab-results'),
      tabResultsText:      document.getElementById('tab-results-text'),
      tabFavorites:        document.getElementById('tab-favorites'),
      tabFavoritesText:    document.getElementById('tab-favorites-text'),
      favCount:            document.getElementById('fav-count'),
      resultsInfo:         document.getElementById('results-info'),
      resultsPanel:        document.getElementById('results-panel'),
      favoritesPanel:      document.getElementById('favorites-panel'),
      moviesGrid:          document.getElementById('movies-grid'),
      favoritesGrid:       document.getElementById('favorites-grid'),
      paginationContainer: document.getElementById('pagination-container'),
      stateContainer:      document.getElementById('state-container'),
      modalBackdrop:       document.getElementById('modal-backdrop'),
      movieModal:          document.getElementById('movie-modal'),
      modalClose:          document.getElementById('modal-close'),
      modalBody:           document.getElementById('modal-body'),
      toastContainer:      document.getElementById('toast-container'),
      footerText:          document.getElementById('footer-text'),
    };
  }

  /* ──────────────────────────────────────────
     4. UTILITY HELPERS & i18N
     ────────────────────────────────────────── */

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.pt[key] || key;
  }

  function translateValueList(rawStr, mapDict) {
    if (!rawStr || rawStr === 'N/A') return rawStr;
    if (state.lang !== 'pt') return rawStr;
    return rawStr
      .split(',')
      .map(item => {
        const trimmed = item.trim();
        return mapDict[trimmed] || trimmed;
      })
      .join(', ');
  }

  function translateAwards(awardsStr) {
    if (!awardsStr || awardsStr === 'N/A' || state.lang !== 'pt') return awardsStr;
    return awardsStr
      .replace(/(\d+)\s+wins/gi, '$1 vitórias')
      .replace(/(\d+)\s+nominations/gi, '$1 indicações')
      .replace(/total/gi, 'no total')
      .replace(/Won\s+(\d+)\s+Oscars/gi, 'Venceu $1 Oscars')
      .replace(/Nominated for\s+(\d+)\s+Oscars/gi, 'Indicado a $1 Oscars')
      .replace(/Won\s+(\d+)\s+BAFTA\s+Film\s+Award/gi, 'Venceu $1 BAFTA')
      .replace(/Nominated for\s+(\d+)\s+BAFTA\s+Film\s+Award/gi, 'Indicado a $1 BAFTA');
  }

  async function translateText(text, targetLang = 'pt-BR') {
    if (!text || text === 'N/A' || state.lang === 'en') return text;
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`;
      const res = await fetch(url);
      if (!res.ok) return text;
      const data = await res.json();
      if (data.responseData && data.responseData.translatedText) {
        return data.responseData.translatedText;
      }
      return text;
    } catch {
      return text;
    }
  }

  function debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function parseYear(yearStr) {
    if (!yearStr) return 0;
    const match = yearStr.match(/\d{4}/);
    return match ? parseInt(match[0], 10) : 0;
  }

  function storageGet(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val !== null ? JSON.parse(val) : fallback;
    } catch {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch { /* ignore */ }
  }

  /* ──────────────────────────────────────────
     5. LANGUAGE, THEME & GENRE MANAGERS
     ────────────────────────────────────────── */

  function loadLang() {
    const saved = storageGet(CONFIG.STORAGE_KEY_LANG, 'pt');
    applyLang(saved);
  }

  function applyLang(lang) {
    state.lang = lang === 'en' ? 'en' : 'pt';
    document.documentElement.lang = state.lang === 'pt' ? 'pt-BR' : 'en';
    storageSet(CONFIG.STORAGE_KEY_LANG, state.lang);

    if (DOM.pageTitle) DOM.pageTitle.textContent = t('pageTitle');
    if (DOM.logoText) DOM.logoText.textContent = t('logoText');
    if (DOM.searchInput) {
      DOM.searchInput.placeholder = t('searchPlaceholder');
      DOM.searchInput.setAttribute('aria-label', t('searchAriaLabel'));
    }
    if (DOM.searchClear) DOM.searchClear.setAttribute('aria-label', t('clearAriaLabel'));
    if (DOM.langToggle) {
      DOM.langToggle.textContent = t('langLabel');
      DOM.langToggle.title = t('langToggleTitle');
    }
    if (DOM.themeToggle) DOM.themeToggle.title = t('themeToggleTitle');
    if (DOM.heroTitle) DOM.heroTitle.innerHTML = t('heroTitle');
    if (DOM.heroSubtitle) DOM.heroSubtitle.textContent = t('heroSubtitle');
    if (DOM.tabResultsText) DOM.tabResultsText.textContent = t('tabResults');
    if (DOM.tabFavoritesText) DOM.tabFavoritesText.textContent = t('tabFavorites');
    if (DOM.footerText) DOM.footerText.textContent = t('footerText');

    renderGenreBar();
    refreshUI();
  }

  function toggleLang() {
    applyLang(state.lang === 'pt' ? 'en' : 'pt');
  }

  function loadTheme() {
    const saved = storageGet(CONFIG.STORAGE_KEY_THEME, 'dark');
    applyTheme(saved);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (DOM.themeToggle) DOM.themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    storageSet(CONFIG.STORAGE_KEY_THEME, theme);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  function renderGenreBar() {
    if (!DOM.genreBar) return;
    DOM.genreBar.innerHTML = GENRES.map(g => `
      <button
        type="button"
        class="genre-chip ${g.id === state.activeGenreId ? 'active' : ''}"
        data-genre-id="${g.id}"
      >${state.lang === 'pt' ? g.pt : g.en}</button>
    `).join('');
  }

  function selectGenre(genreId) {
    state.activeGenreId = genreId;

    if (DOM.searchInput) {
      DOM.searchInput.value = '';
    }
    if (DOM.searchClear) {
      DOM.searchClear.classList.remove('visible');
    }

    renderGenreBar();
    loadGenreCategory(genreId);
  }

  /* ──────────────────────────────────────────
     6. API SERVICE & CURATED GENRE LOADER
     ────────────────────────────────────────── */

  async function fetchOmdbPage(term, page = 1) {
    const url = `${CONFIG.BASE_URL}?apikey=${CONFIG.API_KEY}&s=${encodeURIComponent(term)}&type=movie&page=${page}`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.Response === 'True') {
        return {
          movies: data.Search || [],
          totalResults: parseInt(data.totalResults, 10) || 0
        };
      }
      return { movies: [], totalResults: 0, error: data.Error };
    } catch (err) {
      console.error('API Error:', err);
      return { movies: [], totalResults: 0, error: 'Falha na conexão' };
    }
  }

  async function loadGenreCategory(genreId) {
    const genreObj = GENRES.find(g => g.id === genreId) || GENRES[0];
    state.query = '';
    state.currentPage = 1;
    state.activeTab = 'results';

    showLoading();
    refreshUI();

    try {
      const resultsArray = await Promise.all(
        genreObj.queries.map(q => fetchOmdbPage(q, 1))
      );

      const seenIds = new Set();
      let combinedMovies = [];

      resultsArray.forEach(res => {
        if (res.movies && res.movies.length > 0) {
          res.movies.forEach(m => {
            if (!seenIds.has(m.imdbID) && m.Poster && m.Poster !== 'N/A') {
              seenIds.add(m.imdbID);
              combinedMovies.push(m);
            }
          });
        }
      });

      combinedMovies.sort((a, b) => parseYear(b.Year) - parseYear(a.Year));

      if (combinedMovies.length > 0) {
        state.results = combinedMovies;
        state.totalResults = combinedMovies.length;
        showResults();
      } else {
        state.results = [];
        state.totalResults = 0;
        showError(t('noResultsText'));
      }
    } catch (err) {
      showError(t('noResultsText'));
    }
    refreshUI();
  }

  async function searchMovies(rawQuery, page = 1) {
    const cleanQuery = rawQuery.trim().toLowerCase();
    const translatedTerm = SEARCH_TRANSLATIONS[cleanQuery];

    const queriesToRun = [rawQuery];
    if (translatedTerm && translatedTerm.toLowerCase() !== cleanQuery) {
      queriesToRun.push(translatedTerm);
    }

    try {
      const resultsArray = await Promise.all(
        queriesToRun.map(q => fetchOmdbPage(q, page))
      );

      const seenIds = new Set();
      let combinedMovies = [];
      let maxTotal = 0;

      resultsArray.forEach(res => {
        if (res.totalResults > maxTotal) maxTotal = res.totalResults;
        if (res.movies && res.movies.length > 0) {
          res.movies.forEach(m => {
            if (!seenIds.has(m.imdbID)) {
              seenIds.add(m.imdbID);
              combinedMovies.push(m);
            }
          });
        }
      });

      combinedMovies.sort((a, b) => parseYear(b.Year) - parseYear(a.Year));

      if (combinedMovies.length > 0) {
        return {
          movies: combinedMovies,
          totalResults: maxTotal || combinedMovies.length
        };
      }

      const firstError = resultsArray.find(r => r.error)?.error;
      return { error: firstError || t('noResultsTitle') };
    } catch (err) {
      return { error: t('noResultsText') };
    }
  }

  async function fetchMovieDetails(imdbID) {
    const url = `${CONFIG.BASE_URL}?apikey=${CONFIG.API_KEY}&i=${imdbID}&plot=full`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data.Response === 'True' ? data : null;
    } catch (err) {
      console.error('Detail fetch error:', err);
      return null;
    }
  }

  /* ──────────────────────────────────────────
     7. FAVORITES MANAGER
     ────────────────────────────────────────── */

  function loadFavorites() {
    state.favorites = storageGet(CONFIG.STORAGE_KEY_FAVS, []);
    updateFavCount();
  }

  function saveFavorites() {
    storageSet(CONFIG.STORAGE_KEY_FAVS, state.favorites);
    updateFavCount();
  }

  function isFavorite(imdbID) {
    return state.favorites.some(f => f.imdbID === imdbID);
  }

  function toggleFavorite(movie) {
    const idx = state.favorites.findIndex(f => f.imdbID === movie.imdbID);
    if (idx !== -1) {
      state.favorites.splice(idx, 1);
      showToast('⭐', `"${movie.Title}" ${t('favRemoved')}`);
    } else {
      state.favorites.push({
        imdbID: movie.imdbID,
        Title: movie.Title,
        Year: movie.Year,
        Type: movie.Type,
        Poster: movie.Poster,
      });
      showToast('🌟', `"${movie.Title}" ${t('favAdded')}`);
    }
    saveFavorites();
    refreshUI();
  }

  function updateFavCount() {
    if (DOM.favCount) DOM.favCount.textContent = state.favorites.length;
  }

  /* ──────────────────────────────────────────
     8. UI RENDERERS
     ────────────────────────────────────────── */

  function getTypeLabel(type) {
    const map = {
      movie: t('typeMovie'),
      series: t('typeSeries'),
      episode: t('typeEpisode'),
      game: t('typeGame')
    };
    return map[type] || type;
  }

  function renderCard(movie) {
    const hasPoster = movie.Poster && movie.Poster !== 'N/A' && movie.Poster.startsWith('http');
    const isFav = isFavorite(movie.imdbID);

    return `
      <article class="movie-card" data-imdbid="${escapeHTML(movie.imdbID)}" tabindex="0" role="button" aria-label="${t('viewDetails')} ${escapeHTML(movie.Title)}">
        <div class="movie-card__poster-wrapper">
          ${hasPoster
            ? `<img
                class="movie-card__poster"
                src="${escapeHTML(movie.Poster)}"
                alt="Poster ${escapeHTML(movie.Title)}"
                loading="lazy"
                referrerpolicy="no-referrer"
                onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
              >`
            : ''
          }
          <div class="movie-card__poster-placeholder" style="${hasPoster ? 'display: none;' : ''}">
            <span class="movie-card__poster-placeholder-title">${escapeHTML(movie.Title)}</span>
            <span class="movie-card__poster-placeholder-year">${escapeHTML(movie.Year)}</span>
          </div>
          <div class="movie-card__overlay">
            <span class="movie-card__overlay-text">${t('viewDetails')}</span>
          </div>
          <button
            type="button"
            class="movie-card__fav-btn ${isFav ? 'is-fav' : ''}"
            data-fav-id="${escapeHTML(movie.imdbID)}"
            aria-label="${isFav ? t('removeFav') : t('addFav')}"
            title="${isFav ? t('removeFav') : t('addFav')}"
          >${isFav ? '★' : '☆'}</button>
        </div>
        <div class="movie-card__info">
          <h3 class="movie-card__title">${escapeHTML(movie.Title)}</h3>
          <div class="movie-card__meta">
            <span class="movie-card__year">${escapeHTML(movie.Year)}</span>
            <span class="movie-card__type">${escapeHTML(getTypeLabel(movie.Type))}</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderSkeletons(count = 10) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `
        <div class="skeleton-card">
          <div class="skeleton-card__poster"></div>
          <div class="skeleton-card__info">
            <div class="skeleton-card__title"></div>
            <div class="skeleton-card__meta"></div>
          </div>
        </div>
      `;
    }
    return html;
  }

  function renderPagination() {
    if (!DOM.paginationContainer) return;
    const totalPages = Math.ceil(state.totalResults / CONFIG.RESULTS_PER_PAGE);
    if (totalPages <= 1) {
      DOM.paginationContainer.innerHTML = '';
      return;
    }

    const page = state.currentPage;
    let html = `<nav class="pagination" aria-label="${t('tabResults')}">`;

    html += `<button class="pagination__btn" data-page="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="${t('prevPage')}">◀</button>`;

    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    if (start > 1) {
      html += `<button class="pagination__btn" data-page="1">1</button>`;
      if (start > 2) html += `<span class="pagination__info">…</span>`;
    }

    for (let i = start; i <= end; i++) {
      html += `<button class="pagination__btn ${i === page ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }

    if (end < totalPages) {
      if (end < totalPages - 1) html += `<span class="pagination__info">…</span>`;
      html += `<button class="pagination__btn" data-page="${totalPages}">${totalPages}</button>`;
    }

    html += `<button class="pagination__btn" data-page="${page + 1}" ${page === totalPages ? 'disabled' : ''} aria-label="${t('nextPage')}">▶</button>`;
    html += '</nav>';

    DOM.paginationContainer.innerHTML = html;
  }

  function renderEmptyState(icon, title, text) {
    return `
      <div class="empty-state">
        <div class="empty-state__icon">${icon}</div>
        <h3 class="empty-state__title">${escapeHTML(title)}</h3>
        <p class="empty-state__text">${escapeHTML(text)}</p>
      </div>
    `;
  }

  function renderModalContent(movie) {
    const hasPoster = movie.Poster && movie.Poster !== 'N/A' && movie.Poster.startsWith('http');
    const isFav = isFavorite(movie.imdbID);

    let ratingsHTML = '';
    if (movie.Ratings && movie.Ratings.length > 0) {
      ratingsHTML = '<div class="modal__ratings">';
      movie.Ratings.forEach(r => {
        let cls = '';
        let label = r.Source;
        if (r.Source.includes('Internet Movie Database')) { cls = 'imdb'; label = 'IMDb'; }
        else if (r.Source.includes('Rotten Tomatoes')) { cls = 'rt'; label = 'Rotten Tomatoes'; }
        else if (r.Source.includes('Metacritic')) { cls = 'meta'; label = 'Metacritic'; }

        ratingsHTML += `
          <div class="rating-badge rating-badge--${cls}">
            <span class="rating-badge__score">${escapeHTML(r.Value)}</span>
            <span class="rating-badge__label">${escapeHTML(label)}</span>
          </div>
        `;
      });
      ratingsHTML += '</div>';
    }

    const translatedGenre = translateValueList(movie.Genre, GENRE_MAP_PT);
    const translatedLanguage = translateValueList(movie.Language, LANG_MAP_PT);
    const translatedCountry = translateValueList(movie.Country, COUNTRY_MAP_PT);
    const translatedAwards = translateAwards(movie.Awards);

    const infoItems = [
      { label: t('director'), value: movie.Director },
      { label: t('writer'), value: movie.Writer },
      { label: t('actors'), value: movie.Actors },
      { label: t('genre'), value: translatedGenre },
      { label: t('language'), value: translatedLanguage },
      { label: t('country'), value: translatedCountry },
      { label: t('awards'), value: translatedAwards },
      { label: t('boxOffice'), value: movie.BoxOffice },
    ].filter(item => item.value && item.value !== 'N/A');

    const initialPlot = plotTranslationCache[movie.imdbID] || movie.Plot;

    return `
      <div class="modal__hero">
        <div class="modal__poster">
          ${hasPoster
            ? `<img
                src="${escapeHTML(movie.Poster)}"
                alt="Poster ${escapeHTML(movie.Title)}"
                referrerpolicy="no-referrer"
                onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
              >`
            : ''
          }
          <div class="modal__poster-placeholder" style="${hasPoster ? 'display: none;' : ''}">
            <span>🎞️</span>
          </div>
        </div>
        <div class="modal__details">
          <h2 class="modal__title" id="modal-title">${escapeHTML(movie.Title)}</h2>
          <div class="modal__meta-row">
            ${movie.Year && movie.Year !== 'N/A' ? `<span class="modal__meta-tag"><span>📅</span> ${escapeHTML(movie.Year)}</span>` : ''}
            ${movie.Runtime && movie.Runtime !== 'N/A' ? `<span class="modal__meta-tag"><span>⏱️</span> ${escapeHTML(movie.Runtime)}</span>` : ''}
            ${movie.Rated && movie.Rated !== 'N/A' ? `<span class="modal__meta-tag"><span>🏷️</span> ${escapeHTML(movie.Rated)}</span>` : ''}
            ${movie.Type ? `<span class="modal__meta-tag"><span>🎬</span> ${escapeHTML(getTypeLabel(movie.Type))}</span>` : ''}
          </div>
          ${ratingsHTML}
          <button
            type="button"
            class="modal__fav-btn ${isFav ? 'is-fav' : ''}"
            id="modal-fav-btn"
            data-fav-id="${escapeHTML(movie.imdbID)}"
          >${isFav ? t('inFav') : t('addFavModal')}</button>
        </div>
      </div>

      ${movie.Plot && movie.Plot !== 'N/A' ? `
        <div>
          <h3 class="modal__plot-title">${t('synopsis')}</h3>
          <p class="modal__plot" id="modal-plot-text">${escapeHTML(initialPlot)}</p>
        </div>
      ` : ''}

      ${infoItems.length > 0 ? `
        <div>
          <h3 class="modal__info-title">${t('info')}</h3>
          <div class="modal__info-grid">
            ${infoItems.map(item => `
              <div class="modal__info-item">
                <div class="modal__info-label">${escapeHTML(item.label)}</div>
                <div class="modal__info-value">${escapeHTML(item.value)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;
  }

  /* ──────────────────────────────────────────
     9. UI STATE MANAGEMENT
     ────────────────────────────────────────── */

  function refreshUI() {
    updateFavCount();

    const hasQuery = state.query.trim().length > 0;
    if (DOM.sectionHeader) DOM.sectionHeader.style.display = '';

    if (state.activeTab === 'results') {
      if (DOM.tabResults) DOM.tabResults.classList.add('active');
      if (DOM.tabFavorites) DOM.tabFavorites.classList.remove('active');
      if (DOM.resultsPanel) DOM.resultsPanel.classList.remove('hidden');
      if (DOM.favoritesPanel) DOM.favoritesPanel.classList.add('hidden');

      if (DOM.resultsInfo) {
        if (hasQuery && state.totalResults > 0) {
          DOM.resultsInfo.textContent = `${state.totalResults.toLocaleString(state.lang === 'pt' ? 'pt-BR' : 'en-US')} ${t('resultsFor')} "${state.query}"`;
        } else {
          DOM.resultsInfo.textContent = '';
        }
      }
    } else {
      if (DOM.tabResults) DOM.tabResults.classList.remove('active');
      if (DOM.tabFavorites) DOM.tabFavorites.classList.add('active');
      if (DOM.resultsPanel) DOM.resultsPanel.classList.add('hidden');
      if (DOM.favoritesPanel) DOM.favoritesPanel.classList.remove('hidden');
      if (DOM.resultsInfo) DOM.resultsInfo.textContent = '';

      renderFavoritesGrid();
    }

    document.querySelectorAll('.movie-card__fav-btn').forEach(btn => {
      const id = btn.dataset.favId;
      const fav = isFavorite(id);
      btn.classList.toggle('is-fav', fav);
      btn.textContent = fav ? '★' : '☆';
      btn.setAttribute('aria-label', fav ? t('removeFav') : t('addFav'));
      btn.setAttribute('title', fav ? t('removeFav') : t('addFav'));
    });
  }

  function renderFavoritesGrid() {
    if (!DOM.favoritesGrid || !DOM.stateContainer) return;
    if (state.favorites.length === 0) {
      DOM.favoritesGrid.innerHTML = '';
      DOM.stateContainer.innerHTML = state.activeTab === 'favorites'
        ? renderEmptyState('⭐', t('noFavsTitle'), t('noFavsText'))
        : '';
      return;
    }
    DOM.stateContainer.innerHTML = '';
    DOM.favoritesGrid.innerHTML = state.favorites.map(renderCard).join('');
  }

  function showLoading() {
    state.isLoading = true;
    if (DOM.moviesGrid) DOM.moviesGrid.innerHTML = renderSkeletons(10);
    if (DOM.paginationContainer) DOM.paginationContainer.innerHTML = '';
    if (DOM.stateContainer) DOM.stateContainer.innerHTML = '';
  }

  function showResults() {
    state.isLoading = false;
    if (!DOM.moviesGrid) return;
    if (state.results.length > 0) {
      DOM.moviesGrid.innerHTML = state.results.map(renderCard).join('');
      renderPagination();
      if (DOM.stateContainer) DOM.stateContainer.innerHTML = '';
    } else {
      DOM.moviesGrid.innerHTML = '';
      if (DOM.paginationContainer) DOM.paginationContainer.innerHTML = '';
    }
  }

  function showError(message) {
    state.isLoading = false;
    if (DOM.moviesGrid) DOM.moviesGrid.innerHTML = '';
    if (DOM.paginationContainer) DOM.paginationContainer.innerHTML = '';
    if (DOM.stateContainer) DOM.stateContainer.innerHTML = renderEmptyState('🔍', t('noResultsTitle'), message || t('noResultsText'));
  }

  /* ──────────────────────────────────────────
     10. MODAL CONTROLLER & AUTOMATIC PLOT TRANSLATION
     ────────────────────────────────────────── */

  async function openModal(imdbID) {
    state.selectedMovieId = imdbID;

    if (!DOM.modalBody || !DOM.modalBackdrop || !DOM.movieModal) return;

    DOM.modalBody.innerHTML = `
      <div class="empty-state" style="padding: var(--space-8);">
        <div class="empty-state__icon" style="animation: spin 1s linear infinite;">⏳</div>
        <h3 class="empty-state__title">${t('loadingDetails')}</h3>
      </div>
    `;
    DOM.modalBackdrop.classList.add('open');
    DOM.movieModal.classList.add('open');
    document.body.style.overflow = 'hidden';

    const movie = await fetchMovieDetails(imdbID);

    if (movie) {
      DOM.modalBody.innerHTML = renderModalContent(movie);

      const modalFavBtn = document.getElementById('modal-fav-btn');
      if (modalFavBtn) {
        modalFavBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleFavorite(movie);
          const fav = isFavorite(movie.imdbID);
          modalFavBtn.classList.toggle('is-fav', fav);
          modalFavBtn.textContent = fav ? t('inFav') : t('addFavModal');
        });
      }

      if (state.lang === 'pt' && movie.Plot && movie.Plot !== 'N/A' && !plotTranslationCache[movie.imdbID]) {
        const plotEl = document.getElementById('modal-plot-text');
        const translatedPlot = await translateText(movie.Plot, 'pt-BR');
        if (translatedPlot) {
          plotTranslationCache[movie.imdbID] = translatedPlot;
          if (plotEl && state.selectedMovieId === imdbID) {
            plotEl.textContent = translatedPlot;
          }
        }
      }
    } else {
      DOM.modalBody.innerHTML = renderEmptyState('😞', t('noResultsTitle'), t('errorLoadingDetails'));
    }
  }

  function closeModal() {
    if (DOM.modalBackdrop) DOM.modalBackdrop.classList.remove('open');
    if (DOM.movieModal) DOM.movieModal.classList.remove('open');
    document.body.style.overflow = '';
    state.selectedMovieId = null;
  }

  /* ──────────────────────────────────────────
     11. TOAST NOTIFICATIONS
     ────────────────────────────────────────── */

  function showToast(icon, message) {
    if (!DOM.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span class="toast__icon">${icon}</span>
      <span>${escapeHTML(message)}</span>
    `;
    DOM.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      toast.addEventListener('animationend', () => toast.remove());
    }, CONFIG.TOAST_DURATION_MS);
  }

  /* ──────────────────────────────────────────
     12. USER SEARCH HANDLER
     ────────────────────────────────────────── */

  async function performUserSearch(query, page = 1) {
    if (!query.trim()) {
      selectGenre('trending');
      return;
    }

    state.query = query.trim();
    state.currentPage = page;
    state.activeTab = 'results';
    state.activeGenreId = null;
    renderGenreBar();

    showLoading();
    refreshUI();

    const result = await searchMovies(state.query, page);

    if (result.error) {
      state.results = [];
      state.totalResults = 0;
      showError(result.error);
    } else {
      state.results = result.movies;
      state.totalResults = result.totalResults;
      showResults();
    }
    refreshUI();
  }

  const debouncedSearch = debounce((query) => {
    performUserSearch(query, 1);
  }, CONFIG.DEBOUNCE_MS);

  /* ──────────────────────────────────────────
     13. EVENT LISTENERS
     ────────────────────────────────────────── */

  function setupEventListeners() {
    if (DOM.searchInput) {
      DOM.searchInput.addEventListener('input', (e) => {
        const val = e.target.value;
        if (DOM.searchClear) DOM.searchClear.classList.toggle('visible', val.length > 0);
        debouncedSearch(val);
      });
    }

    if (DOM.searchClear) {
      DOM.searchClear.addEventListener('click', () => {
        if (DOM.searchInput) DOM.searchInput.value = '';
        DOM.searchClear.classList.remove('visible');
        selectGenre('trending');
        if (DOM.searchInput) DOM.searchInput.focus();
      });
    }

    if (DOM.langToggle) DOM.langToggle.addEventListener('click', toggleLang);
    if (DOM.themeToggle) DOM.themeToggle.addEventListener('click', toggleTheme);

    if (DOM.genreBar) {
      DOM.genreBar.addEventListener('click', (e) => {
        const chip = e.target.closest('.genre-chip');
        if (chip) {
          const genreId = chip.dataset.genreId;
          selectGenre(genreId);
        }
      });
    }

    if (DOM.tabResults) {
      DOM.tabResults.addEventListener('click', () => {
        state.activeTab = 'results';
        refreshUI();
      });
    }

    if (DOM.tabFavorites) {
      DOM.tabFavorites.addEventListener('click', () => {
        state.activeTab = 'favorites';
        if (DOM.sectionHeader) DOM.sectionHeader.style.display = '';
        refreshUI();
      });
    }

    document.addEventListener('click', (e) => {
      const favBtn = e.target.closest('.movie-card__fav-btn');
      if (favBtn) {
        e.stopPropagation();
        const imdbID = favBtn.dataset.favId;
        const movie = [...state.results, ...state.favorites].find(m => m.imdbID === imdbID);
        if (movie) toggleFavorite(movie);
        return;
      }

      const card = e.target.closest('.movie-card');
      if (card) {
        openModal(card.dataset.imdbid);
        return;
      }

      const pageBtn = e.target.closest('.pagination__btn');
      if (pageBtn && !pageBtn.disabled) {
        const page = parseInt(pageBtn.dataset.page, 10);
        if (!isNaN(page)) {
          if (state.query) {
            performUserSearch(state.query, page);
          } else {
            loadGenreCategory(state.activeGenreId || 'trending');
          }
          if (DOM.sectionHeader) DOM.sectionHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('.movie-card');
        if (card) {
          e.preventDefault();
          openModal(card.dataset.imdbid);
        }
      }
    });

    if (DOM.modalClose) DOM.modalClose.addEventListener('click', closeModal);
    if (DOM.modalBackdrop) DOM.modalBackdrop.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && DOM.movieModal && DOM.movieModal.classList.contains('open')) {
        closeModal();
      }
    });
  }

  /* ──────────────────────────────────────────
     14. INITIALIZATION
     ────────────────────────────────────────── */

  function init() {
    initDOM(); // Initialize DOM references after DOM ready
    loadTheme();
    loadLang();
    loadFavorites();
    setupEventListeners();

    selectGenre('trending');

    if (DOM.searchInput && window.innerWidth > 768) {
      DOM.searchInput.focus();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
