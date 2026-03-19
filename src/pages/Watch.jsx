import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { videoService } from '../services/videoService'
import { commentService, likeService, historyService } from '../services/interactionService'
import VideoCard from '../components/VideoCard'
import { FiThumbsUp, FiMessageCircle, FiEye, FiClock, FiSend, FiTrash2 } from 'react-icons/fi'

export default function Watch() {
  const { id } = useParams()
  const { user } = useAuth()
  const videoRef = useRef(null)

  const [video, setVideo] = useState(null)
  const [relatedVideos, setRelatedVideos] = useState([])
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [likeCount, setLikeCount] = useState(0)
  const [userLiked, setUserLiked] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) loadVideo()
  }, [id])

  async function loadVideo() {
    setLoading(true)
    const { data } = await videoService.getById(id)
    if (data) {
      setVideo(data)
      videoService.incrementViews(id)

      if (user) {
        historyService.add(user.id, id)
      }

      // Load related videos
      const { data: related } = await videoService.getAll(data.category)
      setRelatedVideos((related || []).filter(v => v.id !== id).slice(0, 6))
    }

    // Load comments
    const { data: commentsData } = await commentService.getByVideoId(id)
    setComments(commentsData || [])

    // Load likes
    const { count } = await likeService.getLikeCount(id)
    setLikeCount(count || 0)

    if (user) {
      const liked = await likeService.hasUserLiked(user.id, id)
      setUserLiked(liked)
    }

    setLoading(false)
  }

  async function handleLike() {
    if (!user) return
    const nowLiked = await likeService.toggle(user.id, id)
    setUserLiked(nowLiked)
    setLikeCount(prev => nowLiked ? prev + 1 : prev - 1)
  }

  async function handleComment(e) {
    e.preventDefault()
    if (!user || !newComment.trim()) return

    const { data } = await commentService.add({
      user_id: user.id,
      video_id: id,
      content: newComment.trim(),
    })
    if (data) {
      setComments(prev => [data[0], ...prev])
      setNewComment('')
    }
  }

  async function handleDeleteComment(commentId) {
    await commentService.delete(commentId)
    setComments(prev => prev.filter(c => c.id !== commentId))
  }

  function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="watch-page">
        <div className="watch-loading">
          <div className="spinner"></div>
          <p>Loading video...</p>
        </div>
      </div>
    )
  }

  if (!video) {
    return (
      <div className="watch-page">
        <div className="watch-not-found">
          <h2>Video not found</h2>
          <Link to="/" className="back-btn">Back to Home</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="watch-page">
      <div className="watch-main">
        {/* Video Player */}
        <div className="video-player-wrapper">
          <video
            ref={videoRef}
            src={video.video_url}
            controls
            autoPlay
            className="video-player"
            poster={video.thumbnail_url}
          />
        </div>

        {/* Video Info */}
        <div className="video-info">
          <h1 className="video-title">{video.title}</h1>
          <div className="video-meta-bar">
            <div className="video-stats">
              <span><FiEye /> {video.views?.toLocaleString()} views</span>
              <span><FiClock /> {formatDate(video.created_at)}</span>
              <span className="category-badge">{video.category}</span>
            </div>
            <div className="video-actions">
              <button
                className={`action-btn ${userLiked ? 'liked' : ''}`}
                onClick={handleLike}
                disabled={!user}
                title={!user ? 'Sign in to like' : ''}
              >
                <FiThumbsUp /> {likeCount}
              </button>
            </div>
          </div>

          <div className="video-uploader">
            <div className="uploader-avatar">
              {video.profiles?.username?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div className="uploader-info">
              <span className="uploader-name">{video.profiles?.username || 'Unknown'}</span>
            </div>
          </div>

          <div className="video-description">
            <p>{video.description}</p>
            <span className="duration-badge">{formatDuration(video.duration)}</span>
          </div>
        </div>

        {/* Comments Section */}
        <div className="comments-section">
          <h3><FiMessageCircle /> Comments ({comments.length})</h3>

          {user ? (
            <form className="comment-form" onSubmit={handleComment}>
              <input
                type="text"
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <button type="submit" disabled={!newComment.trim()}>
                <FiSend />
              </button>
            </form>
          ) : (
            <p className="comment-login-msg">
              <Link to="/login">Sign in</Link> to leave a comment
            </p>
          )}

          <div className="comments-list">
            {comments.map(comment => (
              <div key={comment.id} className="comment-item">
                <div className="comment-avatar">
                  {comment.profiles?.username?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="comment-body">
                  <div className="comment-header">
                    <span className="comment-author">{comment.profiles?.username}</span>
                    <span className="comment-date">{formatDate(comment.created_at)}</span>
                  </div>
                  <p className="comment-text">{comment.content}</p>
                </div>
                {user && user.id === comment.user_id && (
                  <button
                    className="comment-delete"
                    onClick={() => handleDeleteComment(comment.id)}
                  >
                    <FiTrash2 />
                  </button>
                )}
              </div>
            ))}
            {comments.length === 0 && (
              <p className="no-comments">No comments yet. Be the first!</p>
            )}
          </div>
        </div>
      </div>

      {/* Related Videos Sidebar */}
      <div className="watch-sidebar">
        <h3>Related Videos</h3>
        <div className="related-list">
          {relatedVideos.map(v => (
            <VideoCard key={v.id} video={v} compact />
          ))}
          {relatedVideos.length === 0 && (
            <p className="no-related">No related videos</p>
          )}
        </div>
      </div>
    </div>
  )
}
