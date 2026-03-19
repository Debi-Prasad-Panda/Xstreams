import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { tmdbService, IMG_SIZES } from '../services/tmdbService'
import { FiPlay, FiStar, FiClock, FiCalendar, FiArrowLeft, FiExternalLink } from 'react-icons/fi'

export default function Details() {
  const { type, id } = useParams()
  const [data, setData] = useState(null)
  const [trailerKey, setTrailerKey] = useState(null)
  const [showTrailer, setShowTrailer] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDetails()
  }, [type, id])

  async function loadDetails() {
    setLoading(true)
    try {
      const result = type === 'tv'
        ? await tmdbService.getTVDetails(id)
        : await tmdbService.getMovieDetails(id)
      setData(result)
      const key = tmdbService.getTrailerKey(result.videos)
      setTrailerKey(key)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  function formatRuntime(mins) {
    if (!mins) return ''
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return h > 0 ? `${h}h ${m}m` : `${m}m`
  }

  if (loading) {
    return (
      <div className="details-loading">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="details-not-found">
        <h2>Not Found</h2>
        <Link to="/" className="back-link"><FiArrowLeft /> Back to Home</Link>
      </div>
    )
  }

  const title = data.title || data.name
  const year = (data.release_date || data.first_air_date || '').slice(0, 4)
  const backdrop = data.backdrop_path ? `${IMG_SIZES.backdrop.original}${data.backdrop_path}` : null
  const poster = data.poster_path ? `${IMG_SIZES.poster.large}${data.poster_path}` : null
  const genres = data.genres?.map(g => g.name) || []
  const cast = data.credits?.cast?.slice(0, 12) || []
  const similar = (data.similar?.results || data.recommendations?.results || []).slice(0, 12)
  const rating = data.vote_average?.toFixed(1)

  return (
    <div className="details-page">
      {/* Trailer Modal */}
      {showTrailer && trailerKey && (
        <div className="trailer-modal" onClick={() => setShowTrailer(false)}>
          <div className="trailer-container" onClick={e => e.stopPropagation()}>
            <button className="trailer-close" onClick={() => setShowTrailer(false)}>✕</button>
            <iframe
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`}
              title="Trailer"
              allowFullScreen
              allow="autoplay; encrypted-media"
            />
          </div>
        </div>
      )}

      {/* Hero Backdrop */}
      <div className="details-hero" style={{ backgroundImage: backdrop ? `url(${backdrop})` : 'none' }}>
        <div className="details-hero-gradient"></div>
      </div>

      {/* Content */}
      <div className="details-content">
        <Link to="/" className="back-link"><FiArrowLeft /> Back</Link>

        <div className="details-main">
          {/* Poster */}
          <div className="details-poster-col">
            {poster && (
              <div className="details-poster">
                <img src={poster} alt={title} />
                {trailerKey && (
                  <button className="poster-play-btn" onClick={() => setShowTrailer(true)}>
                    <FiPlay /> Watch Trailer
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="details-info-col">
            <h1 className="details-title">{title}</h1>

            <div className="details-meta">
              {rating > 0 && (
                <span className="details-rating">
                  <FiStar className="star-filled" /> {rating}
                  <span className="rating-max">/ 10</span>
                </span>
              )}
              {year && <span className="details-year"><FiCalendar /> {year}</span>}
              {data.runtime && <span className="details-runtime"><FiClock /> {formatRuntime(data.runtime)}</span>}
              {data.number_of_seasons && (
                <span className="details-seasons">{data.number_of_seasons} Season{data.number_of_seasons > 1 ? 's' : ''}</span>
              )}
            </div>

            {genres.length > 0 && (
              <div className="details-genres">
                {genres.map(g => <span key={g} className="genre-tag">{g}</span>)}
              </div>
            )}

            {data.tagline && <p className="details-tagline">"{data.tagline}"</p>}

            <div className="details-overview">
              <h3>Overview</h3>
              <p>{data.overview}</p>
            </div>

            <div className="details-actions">
              {trailerKey && (
                <button className="detail-btn detail-btn-primary" onClick={() => setShowTrailer(true)}>
                  <FiPlay /> Play Trailer
                </button>
              )}
              {data.homepage && (
                <a href={data.homepage} target="_blank" rel="noopener noreferrer" className="detail-btn detail-btn-secondary">
                  <FiExternalLink /> Official Site
                </a>
              )}
            </div>

            {/* Production info */}
            <div className="details-extra">
              {data.production_companies?.length > 0 && (
                <div className="details-extra-item">
                  <span className="extra-label">Studio</span>
                  <span className="extra-value">{data.production_companies.map(c => c.name).join(', ')}</span>
                </div>
              )}
              {data.spoken_languages?.length > 0 && (
                <div className="details-extra-item">
                  <span className="extra-label">Language</span>
                  <span className="extra-value">{data.spoken_languages.map(l => l.english_name).join(', ')}</span>
                </div>
              )}
              {data.budget > 0 && (
                <div className="details-extra-item">
                  <span className="extra-label">Budget</span>
                  <span className="extra-value">${(data.budget / 1000000).toFixed(0)}M</span>
                </div>
              )}
              {data.revenue > 0 && (
                <div className="details-extra-item">
                  <span className="extra-label">Revenue</span>
                  <span className="extra-value">${(data.revenue / 1000000).toFixed(0)}M</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Cast */}
        {cast.length > 0 && (
          <div className="details-cast-section">
            <h3>Cast</h3>
            <div className="cast-grid">
              {cast.map(person => (
                <div key={person.id} className="cast-card">
                  {person.profile_path ? (
                    <img
                      src={`${IMG_SIZES.profile.small}${person.profile_path}`}
                      alt={person.name}
                      loading="lazy"
                    />
                  ) : (
                    <div className="cast-no-photo">{person.name?.charAt(0)}</div>
                  )}
                  <div className="cast-info">
                    <span className="cast-name">{person.name}</span>
                    <span className="cast-character">{person.character}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Similar */}
        {similar.length > 0 && (
          <div className="details-similar-section">
            <h3>More Like This</h3>
            <div className="similar-grid">
              {similar.map(item => {
                const itemType = item.media_type || type
                return (
                  <Link key={item.id} to={`/details/${itemType}/${item.id}`} className="similar-card">
                    {item.poster_path ? (
                      <img src={`${IMG_SIZES.poster.medium}${item.poster_path}`} alt={item.title || item.name} loading="lazy" />
                    ) : (
                      <div className="similar-no-poster"><FiPlay /></div>
                    )}
                    <div className="similar-info">
                      <h4>{item.title || item.name}</h4>
                      <span>{item.vote_average?.toFixed(1)} ⭐</span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
