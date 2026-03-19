import { Link } from 'react-router-dom'
import { FiEye, FiClock } from 'react-icons/fi'

export default function VideoCard({ video, compact = false }) {
  function formatDuration(seconds) {
    if (!seconds) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  function formatViews(views) {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`
    return views?.toString() || '0'
  }

  if (compact) {
    return (
      <Link to={`/watch/${video.id}`} className="video-card-compact">
        <div className="compact-thumb">
          <img src={video.thumbnail_url} alt={video.title} loading="lazy" />
          <span className="card-duration">{formatDuration(video.duration)}</span>
        </div>
        <div className="compact-info">
          <h4>{video.title}</h4>
          <span>{formatViews(video.views)} views</span>
        </div>
      </Link>
    )
  }

  return (
    <Link to={`/watch/${video.id}`} className="video-card">
      <div className="card-thumbnail">
        <img src={video.thumbnail_url} alt={video.title} loading="lazy" />
        <div className="card-overlay">
          <span className="card-play">▶</span>
        </div>
        <span className="card-duration">{formatDuration(video.duration)}</span>
        <span className="card-category">{video.category}</span>
      </div>
      <div className="card-info">
        <h3 className="card-title">{video.title}</h3>
        <p className="card-description">{video.description}</p>
        <div className="card-meta">
          <span className="card-uploader">
            {video.profiles?.username || 'Unknown'}
          </span>
          <span className="card-views">
            <FiEye /> {formatViews(video.views)}
          </span>
        </div>
      </div>
    </Link>
  )
}
