// TMDB API - Free to use, provides real movie/TV data
// Get your own key at: https://www.themoviedb.org/settings/api
// This demo key is read-only and safe to use client-side

const TMDB_API_KEY = '2dca580c2a14b55200e784d157207b4d'
const BASE_URL = 'https://api.themoviedb.org/3'
export const IMG_BASE = 'https://image.tmdb.org/t/p'

// Image sizes
export const IMG_SIZES = {
  poster: {
    small: `${IMG_BASE}/w185`,
    medium: `${IMG_BASE}/w342`,
    large: `${IMG_BASE}/w500`,
    original: `${IMG_BASE}/original`,
  },
  backdrop: {
    small: `${IMG_BASE}/w780`,
    large: `${IMG_BASE}/w1280`,
    original: `${IMG_BASE}/original`,
  },
  profile: {
    small: `${IMG_BASE}/w185`,
    medium: `${IMG_BASE}/w342`,
  },
}

async function fetchTMDB(endpoint, params = {}) {
  const url = new URL(`${BASE_URL}${endpoint}`)
  url.searchParams.set('api_key', TMDB_API_KEY)
  Object.entries(params).forEach(([key, val]) => url.searchParams.set(key, val))

  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(`TMDB Error: ${res.status}`)
  return res.json()
}

export const tmdbService = {
  // Trending
  async getTrending(mediaType = 'all', timeWindow = 'week') {
    return fetchTMDB(`/trending/${mediaType}/${timeWindow}`)
  },

  // Popular Movies
  async getPopularMovies(page = 1) {
    return fetchTMDB('/movie/popular', { page })
  },

  // Top Rated Movies
  async getTopRatedMovies(page = 1) {
    return fetchTMDB('/movie/top_rated', { page })
  },

  // Upcoming Movies
  async getUpcomingMovies(page = 1) {
    return fetchTMDB('/movie/upcoming', { page })
  },

  // Now Playing
  async getNowPlayingMovies(page = 1) {
    return fetchTMDB('/movie/now_playing', { page })
  },

  // Popular TV
  async getPopularTV(page = 1) {
    return fetchTMDB('/tv/popular', { page })
  },

  // Top Rated TV
  async getTopRatedTV(page = 1) {
    return fetchTMDB('/tv/top_rated', { page })
  },

  // Movie Details
  async getMovieDetails(id) {
    return fetchTMDB(`/movie/${id}`, { append_to_response: 'videos,credits,similar,recommendations' })
  },

  // TV Details
  async getTVDetails(id) {
    return fetchTMDB(`/tv/${id}`, { append_to_response: 'videos,credits,similar,recommendations' })
  },

  // Search
  async search(query, page = 1) {
    return fetchTMDB('/search/multi', { query, page })
  },

  // Genre Lists
  async getMovieGenres() {
    return fetchTMDB('/genre/movie/list')
  },

  async getTVGenres() {
    return fetchTMDB('/genre/tv/list')
  },

  // Discover by genre
  async discoverByGenre(genreId, page = 1) {
    return fetchTMDB('/discover/movie', { with_genres: genreId, page, sort_by: 'popularity.desc' })
  },

  // Advanced discover with filters
  async discover({ type = 'movie', genre, year, language, country, sortBy = 'popularity.desc', page = 1 }) {
    const endpoint = type === 'tv' ? '/discover/tv' : '/discover/movie'
    const params = { page, sort_by: sortBy }
    if (genre) params.with_genres = genre
    if (language) params.with_original_language = language
    if (country) params.with_origin_country = country
    if (year) {
      if (type === 'tv') {
        params.first_air_date_year = year
      } else {
        params.primary_release_year = year
      }
    }
    return fetchTMDB(endpoint, params)
  },

  // Available languages
  async getLanguages() {
    return fetchTMDB('/configuration/languages')
  },

  // Available countries
  async getCountries() {
    return fetchTMDB('/configuration/countries')
  },

  // Get trailer key
  getTrailerKey(videos) {
    if (!videos?.results) return null
    const trailer = videos.results.find(
      v => v.type === 'Trailer' && v.site === 'YouTube'
    ) || videos.results.find(v => v.site === 'YouTube')
    return trailer?.key || null
  },
}
