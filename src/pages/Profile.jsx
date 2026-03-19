import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { historyService } from '../services/interactionService'
import { FiUser, FiClock, FiFilm, FiMail, FiCalendar } from 'react-icons/fi'

export default function Profile() {
  const { user, profile } = useAuth()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) loadHistory()
  }, [user])

  async function loadHistory() {
    const { data } = await historyService.getByUser(user.id)
    setHistory(data || [])
    setLoading(false)
  }

  function formatDuration(seconds) {
    if (!seconds) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (!user) {
    return (
      <div className="profile-page">
        <div className="profile-auth-required">
          <FiUser className="profile-big-icon" />
          <h2>Sign in to view your profile</h2>
          <Link to="/login" className="auth-btn">Sign In</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar-large">
          {profile?.username?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase()}
        </div>
        <div className="profile-details">
          <h1>{profile?.username || 'User'}</h1>
          <div className="profile-meta">
            <span><FiMail /> {user.email}</span>
            <span><FiCalendar /> Joined {new Date(user.created_at).toLocaleDateString()}</span>
            <span className="role-badge">{profile?.role || 'user'}</span>
          </div>
        </div>
      </div>

      <div className="profile-content">
        <h2><FiClock /> Watch History</h2>
        {loading ? (
          <div className="loading-spinner"><div className="spinner"></div></div>
        ) : history.length === 0 ? (
          <div className="empty-state">
            <FiFilm className="empty-icon" />
            <p>No watch history yet. Start watching!</p>
          </div>
        ) : (
          <div className="history-grid">
            {history.map(item => (
              <Link key={item.id} to={`/watch/${item.videos?.id}`} className="history-item">
                <div className="history-thumb">
                  <img src={item.videos?.thumbnail_url} alt={item.videos?.title} />
                  <span className="history-duration">
                    {formatDuration(item.videos?.duration)}
                  </span>
                </div>
                <div className="history-info">
                  <h4>{item.videos?.title}</h4>
                  <span className="history-views">{item.videos?.views?.toLocaleString()} views</span>
                  <span className="history-watched">
                    Watched {new Date(item.watched_at).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
