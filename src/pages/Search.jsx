import { useState, useEffect, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { tmdbService, IMG_SIZES } from '../services/tmdbService'
import { FiSearch, FiPlay, FiStar, FiX, FiFilter, FiChevronDown, FiGrid, FiList } from 'react-icons/fi'

// Popular languages for the filter
const LANGUAGES = [
  { code: '', name: 'All Languages' },
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'ar', name: 'Arabic' },
  { code: 'th', name: 'Thai' },
  { code: 'tr', name: 'Turkish' },
  { code: 'ta', name: 'Tamil' },
  { code: 'te', name: 'Telugu' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'bn', name: 'Bengali' },
  { code: 'sv', name: 'Swedish' },
  { code: 'pl', name: 'Polish' },
  { code: 'nl', name: 'Dutch' },
]

const COUNTRIES = [
  { code: '', name: 'All Countries' },
  { code: 'US', name: 'United States' },
  { code: 'IN', name: 'India' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'CA', name: 'Canada' },
  { code: 'AU', name: 'Australia' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'JP', name: 'Japan' },
  { code: 'KR', name: 'South Korea' },
  { code: 'CN', name: 'China' },
  { code: 'ES', name: 'Spain' },
  { code: 'IT', name: 'Italy' },
  { code: 'BR', name: 'Brazil' },
  { code: 'MX', name: 'Mexico' },
  { code: 'RU', name: 'Russia' },
  { code: 'SE', name: 'Sweden' },
  { code: 'NO', name: 'Norway' },
  { code: 'DK', name: 'Denmark' },
  { code: 'TH', name: 'Thailand' },
  { code: 'TR', name: 'Turkey' },
  { code: 'NG', name: 'Nigeria' },
]

const SORT_OPTIONS = [
  { value: 'popularity.desc', label: 'Most Popular' },
  { value: 'vote_average.desc', label: 'Highest Rated' },
  { value: 'primary_release_date.desc', label: 'Newest First' },
  { value: 'primary_release_date.asc', label: 'Oldest First' },
  { value: 'revenue.desc', label: 'Highest Revenue' },
  { value: 'vote_count.desc', label: 'Most Voted' },
]

const currentYear = new Date().getFullYear()
const YEARS = [{ value: '', label: 'All Years' }]
for (let y = currentYear + 1; y >= 1970; y--) {
  YEARS.push({ value: String(y), label: String(y) })
}

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams()

  // Search mode vs Browse mode
  const [mode, setMode] = useState(searchParams.get('q') ? 'search' : 'browse')
  const [query, setQuery] = useState(searchParams.get('q') || '')

  // Filters
  const [mediaType, setMediaType] = useState('movie')
  const [selectedGenre, setSelectedGenre] = useState('')
  const [selectedYear, setSelectedYear] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState('')
  const [selectedCountry, setSelectedCountry] = useState('')
  const [sortBy, setSortBy] = useState('popularity.desc')
  const [showFilters, setShowFilters] = useState(true)

  // Data
  const [genres, setGenres] = useState([])
  const [results, setResults] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [initialLoad, setInitialLoad] = useState(true)

  // Load genres on mount and when media type changes
  useEffect(() => {
    loadGenres()
  }, [mediaType])

  // Auto-discover on filter change
  useEffect(() => {
    if (mode === 'browse') {
      discoverContent(1)
    }
  }, [mediaType, selectedGenre, selectedYear, selectedLanguage, selectedCountry, sortBy])

  // Auto-search if query param exists
  useEffect(() => {
    const q = searchParams.get('q')
    if (q) {
      setQuery(q)
      setMode('search')
      performSearch(q)
    } else if (initialLoad) {
      setMode('browse')
      discoverContent(1)
    }
    setInitialLoad(false)
  }, [])

  async function loadGenres() {
    try {
      const data = mediaType === 'tv'
        ? await tmdbService.getTVGenres()
        : await tmdbService.getMovieGenres()
      setGenres(data.genres || [])
    } catch (err) {
      console.error(err)
    }
  }

  async function discoverContent(pageNum = 1) {
    setLoading(true)
    try {
      const data = await tmdbService.discover({
        type: mediaType,
        genre: selectedGenre,
        year: selectedYear,
        language: selectedLanguage,
        country: selectedCountry,
        sortBy,
        page: pageNum,
      })
      if (pageNum === 1) {
        setResults(data.results || [])
      } else {
        setResults(prev => [...prev, ...(data.results || [])])
      }
      setPage(pageNum)
      setTotalPages(data.total_pages || 1)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  async function performSearch(searchQuery) {
    if (!searchQuery.trim()) return
    setLoading(true)
    try {
      const data = await tmdbService.search(searchQuery)
      setResults(data.results?.filter(r => r.media_type !== 'person') || [])
      setTotalPages(data.total_pages || 1)
      setPage(1)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  function handleSearch(e) {
    e?.preventDefault()
    if (!query.trim()) {
      setMode('browse')
      discoverContent(1)
      return
    }
    setMode('search')
    setSearchParams({ q: query })
    performSearch(query)
  }

  function clearSearch() {
    setQuery('')
    setMode('browse')
    setSearchParams({})
    discoverContent(1)
  }

  function clearAllFilters() {
    setSelectedGenre('')
    setSelectedYear('')
    setSelectedLanguage('')
    setSelectedCountry('')
    setSortBy('popularity.desc')
  }

  const hasActiveFilters = selectedGenre || selectedYear || selectedLanguage || selectedCountry || sortBy !== 'popularity.desc'

  function getActiveFilterCount() {
    let count = 0
    if (selectedGenre) count++
    if (selectedYear) count++
    if (selectedLanguage) count++
    if (selectedCountry) count++
    if (sortBy !== 'popularity.desc') count++
    return count
  }

  return (
    <div className="browse-page">
      {/* Header */}
      <div className="browse-header">
        <div className="browse-header-top">
          <h1>Browse</h1>
          <p>Discover movies and TV shows</p>
        </div>

        {/* Search Bar */}
        <form className="browse-search-bar" onSubmit={handleSearch}>
          <FiSearch className="browse-search-icon" />
          <input
            type="text"
            placeholder="Search by title, actor, director..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" className="browse-search-clear" onClick={clearSearch}>
              <FiX />
            </button>
          )}
          <button type="submit" className="browse-search-submit">Search</button>
        </form>

        {/* Media Type Toggle + Filter Toggle */}
        <div className="browse-controls">
          <div className="media-type-toggle">
            <button
              className={`type-btn ${mediaType === 'movie' ? 'active' : ''}`}
              onClick={() => { setMediaType('movie'); setSelectedGenre(''); setMode('browse') }}
            >
              🎬 Movies
            </button>
            <button
              className={`type-btn ${mediaType === 'tv' ? 'active' : ''}`}
              onClick={() => { setMediaType('tv'); setSelectedGenre(''); setMode('browse') }}
            >
              📺 TV Shows
            </button>
          </div>

          <button
            className={`filter-toggle-btn ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <FiFilter />
            Filters
            {getActiveFilterCount() > 0 && (
              <span className="filter-count">{getActiveFilterCount()}</span>
            )}
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && mode === 'browse' && (
          <div className="filters-panel">
            {/* Genre Pills */}
            <div className="filter-section">
              <label className="filter-label">Genre</label>
              <div className="genre-pills">
                <button
                  className={`genre-pill ${selectedGenre === '' ? 'active' : ''}`}
                  onClick={() => setSelectedGenre('')}
                >
                  All
                </button>
                {genres.map(g => (
                  <button
                    key={g.id}
                    className={`genre-pill ${selectedGenre === String(g.id) ? 'active' : ''}`}
                    onClick={() => setSelectedGenre(selectedGenre === String(g.id) ? '' : String(g.id))}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Dropdowns row */}
            <div className="filter-dropdowns">
              <div className="filter-dropdown-group">
                <label>Year</label>
                <div className="custom-select">
                  <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)}>
                    {YEARS.map(y => (
                      <option key={y.value} value={y.value}>{y.label}</option>
                    ))}
                  </select>
                  <FiChevronDown className="select-arrow" />
                </div>
              </div>

              <div className="filter-dropdown-group">
                <label>Language</label>
                <div className="custom-select">
                  <select value={selectedLanguage} onChange={e => setSelectedLanguage(e.target.value)}>
                    {LANGUAGES.map(l => (
                      <option key={l.code} value={l.code}>{l.name}</option>
                    ))}
                  </select>
                  <FiChevronDown className="select-arrow" />
                </div>
              </div>

              <div className="filter-dropdown-group">
                <label>Country</label>
                <div className="custom-select">
                  <select value={selectedCountry} onChange={e => setSelectedCountry(e.target.value)}>
                    {COUNTRIES.map(c => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </select>
                  <FiChevronDown className="select-arrow" />
                </div>
              </div>

              <div className="filter-dropdown-group">
                <label>Sort By</label>
                <div className="custom-select">
                  <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
                    {SORT_OPTIONS.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <FiChevronDown className="select-arrow" />
                </div>
              </div>
            </div>

            {hasActiveFilters && (
              <button className="clear-filters-btn" onClick={clearAllFilters}>
                <FiX /> Clear All Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results */}
      <div className="browse-results">
        {mode === 'search' && query && (
          <div className="browse-results-header">
            <h2>Search results for "{query}"</h2>
            <span className="result-count">{results.length} results</span>
          </div>
        )}

        {mode === 'browse' && (
          <div className="browse-results-header">
            <h2>
              {selectedGenre ? genres.find(g => String(g.id) === selectedGenre)?.name + ' ' : ''}
              {mediaType === 'tv' ? 'TV Shows' : 'Movies'}
              {selectedYear ? ` (${selectedYear})` : ''}
              {selectedLanguage ? ` · ${LANGUAGES.find(l => l.code === selectedLanguage)?.name}` : ''}
              {selectedCountry ? ` · ${COUNTRIES.find(c => c.code === selectedCountry)?.name}` : ''}
            </h2>
            <span className="result-count">{results.length}+ results</span>
          </div>
        )}

        {loading && results.length === 0 ? (
          <div className="browse-loading">
            <div className="spinner"></div>
            <p>{mode === 'search' ? 'Searching...' : 'Discovering...'}</p>
          </div>
        ) : results.length === 0 ? (
          <div className="browse-empty">
            <FiSearch className="empty-icon" />
            <h2>No results found</h2>
            <p>Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <>
            <div className="browse-grid">
              {results.map(item => {
                const title = item.title || item.name
                const poster = item.poster_path ? `${IMG_SIZES.poster.medium}${item.poster_path}` : null
                const itemType = item.media_type || mediaType
                const rating = item.vote_average?.toFixed(1)
                const year = (item.release_date || item.first_air_date || '').slice(0, 4)

                return (
                  <Link key={`${item.id}-${itemType}`} to={`/details/${itemType}/${item.id}`} className="browse-card">
                    <div className="browse-card-poster">
                      {poster ? (
                        <img src={poster} alt={title} loading="lazy" />
                      ) : (
                        <div className="card-no-poster"><FiPlay /></div>
                      )}
                      <div className="browse-card-overlay">
                        <div className="card-hover-play">▶</div>
                      </div>
                      {rating > 0 && (
                        <div className="browse-card-rating">
                          <FiStar /> {rating}
                        </div>
                      )}
                      <span className="browse-card-type">{itemType === 'movie' ? '🎬' : '📺'}</span>
                    </div>
                    <div className="browse-card-info">
                      <h3>{title}</h3>
                      <div className="browse-card-meta">
                        {year && <span>{year}</span>}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>

            {/* Load More */}
            {mode === 'browse' && page < totalPages && page < 10 && (
              <div className="browse-load-more">
                <button
                  className="load-more-btn"
                  onClick={() => discoverContent(page + 1)}
                  disabled={loading}
                >
                  {loading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
