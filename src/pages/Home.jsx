import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { tmdbService, IMG_SIZES } from '../services/tmdbService'
import { useAuth } from '../context/AuthContext'
import { FiPlay, FiInfo, FiChevronLeft, FiChevronRight, FiStar, FiTrendingUp } from 'react-icons/fi'

function HeroBanner({ item }) {
  if (!item) return null

  const title = item.title || item.name
  const backdrop = item.backdrop_path
    ? `${IMG_SIZES.backdrop.original}${item.backdrop_path}`
    : null
  const year = (item.release_date || item.first_air_date || '').slice(0, 4)
  const rating = item.vote_average?.toFixed(1)
  const mediaType = item.media_type || (item.title ? 'movie' : 'tv')

  return (
    <div className="hero-banner" style={{ backgroundImage: backdrop ? `url(${backdrop})` : 'none' }}>
      <div className="hero-gradient-left"></div>
      <div className="hero-gradient-bottom"></div>
      <div className="hero-info">
        <div className="hero-badge-row">
          <span className="hero-badge top-badge"><FiTrendingUp /> #1 Trending</span>
          <span className="hero-badge type-badge">{mediaType === 'movie' ? '🎬 Movie' : '📺 TV Show'}</span>
        </div>
        <h1 className="hero-title">{title}</h1>
        <div className="hero-meta">
          {rating && <span className="hero-rating"><FiStar className="star-icon" /> {rating}</span>}
          {year && <span className="hero-year">{year}</span>}
        </div>
        <p className="hero-overview">{item.overview?.slice(0, 200)}{item.overview?.length > 200 ? '...' : ''}</p>
        <div className="hero-buttons">
          <Link to={`/details/${mediaType}/${item.id}`} className="hero-btn hero-btn-play">
            <FiPlay /> Play
          </Link>
          <Link to={`/details/${mediaType}/${item.id}`} className="hero-btn hero-btn-info">
            <FiInfo /> More Info
          </Link>
        </div>
      </div>
    </div>
  )
}

function ContentRow({ title, items, icon }) {
  const rowRef = useRef(null)

  function scroll(direction) {
    if (!rowRef.current) return
    const amount = rowRef.current.clientWidth * 0.8
    rowRef.current.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' })
  }

  if (!items?.length) return null

  return (
    <div className="content-row">
      <h2 className="row-title">{icon} {title}</h2>
      <div className="row-wrapper">
        <button className="row-arrow row-arrow-left" onClick={() => scroll('left')}>
          <FiChevronLeft />
        </button>
        <div className="row-scroll" ref={rowRef}>
          {items.map(item => (
            <ContentCard key={item.id} item={item} />
          ))}
        </div>
        <button className="row-arrow row-arrow-right" onClick={() => scroll('right')}>
          <FiChevronRight />
        </button>
      </div>
    </div>
  )
}

function ContentCard({ item }) {
  const title = item.title || item.name
  const poster = item.poster_path
    ? `${IMG_SIZES.poster.medium}${item.poster_path}`
    : null
  const rating = item.vote_average?.toFixed(1)
  const year = (item.release_date || item.first_air_date || '').slice(0, 4)
  const mediaType = item.media_type || (item.title ? 'movie' : 'tv')

  return (
    <Link to={`/details/${mediaType}/${item.id}`} className="content-card">
      <div className="card-poster">
        {poster ? (
          <img src={poster} alt={title} loading="lazy" />
        ) : (
          <div className="card-no-poster">
            <FiPlay />
          </div>
        )}
        <div className="card-hover-overlay">
          <div className="card-hover-play">▶</div>
        </div>
        {rating > 0 && (
          <div className="card-rating">
            <FiStar /> {rating}
          </div>
        )}
      </div>
      <div className="card-details">
        <h3 className="card-name">{title}</h3>
        <span className="card-year">{year}</span>
      </div>
    </Link>
  )
}

export default function Home() {
  const { user } = useAuth()
  const [heroItem, setHeroItem] = useState(null)
  const [trending, setTrending] = useState([])
  const [popular, setPopular] = useState([])
  const [topRated, setTopRated] = useState([])
  const [upcoming, setUpcoming] = useState([])
  const [popularTV, setPopularTV] = useState([])
  const [topRatedTV, setTopRatedTV] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAll()
  }, [])

  async function loadAll() {
    try {
      const [trendRes, popRes, topRes, upRes, tvPopRes, tvTopRes] = await Promise.all([
        tmdbService.getTrending('all', 'week'),
        tmdbService.getPopularMovies(),
        tmdbService.getTopRatedMovies(),
        tmdbService.getUpcomingMovies(),
        tmdbService.getPopularTV(),
        tmdbService.getTopRatedTV(),
      ])

      const trendingItems = trendRes.results || []
      setTrending(trendingItems)
      setHeroItem(trendingItems[Math.floor(Math.random() * Math.min(5, trendingItems.length))])
      setPopular(popRes.results || [])
      setTopRated(topRes.results || [])
      setUpcoming(upRes.results || [])
      setPopularTV(tvPopRes.results || [])
      setTopRatedTV(tvTopRes.results || [])
    } catch (err) {
      console.error('TMDB Error:', err)
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-logo">
          <FiPlay className="loading-logo-icon" />
          <span>XStreams</span>
        </div>
        <div className="loading-bar">
          <div className="loading-bar-fill"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="home-page">
      <HeroBanner item={heroItem} />

      <div className="content-rows">
        <ContentRow title="Trending Now" items={trending} icon="🔥" />
        <ContentRow title="Popular Movies" items={popular} icon="🎬" />
        <ContentRow title="Top Rated Movies" items={topRated} icon="⭐" />
        <ContentRow title="Coming Soon" items={upcoming} icon="🎯" />
        <ContentRow title="Popular TV Shows" items={popularTV} icon="📺" />
        <ContentRow title="Top Rated TV" items={topRatedTV} icon="🏆" />
      </div>
    </div>
  )
}
