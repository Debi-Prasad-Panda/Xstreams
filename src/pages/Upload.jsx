import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { videoService } from '../services/videoService'
import { FiUpload, FiFilm, FiTag, FiFileText, FiLink } from 'react-icons/fi'

export default function Upload() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    description: '',
    video_url: '',
    thumbnail_url: '',
    category: 'general',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!form.title || !form.video_url) {
      setError('Title and Video URL are required')
      setLoading(false)
      return
    }

    const { data, error: err } = await videoService.upload({
      ...form,
      uploaded_by: user.id,
    })

    if (err) {
      setError(err.message)
    } else {
      setSuccess(true)
      setTimeout(() => navigate(`/watch/${data[0].id}`), 1500)
    }
    setLoading(false)
  }

  if (!user) {
    return (
      <div className="upload-page">
        <div className="upload-auth-required">
          <FiUpload className="upload-big-icon" />
          <h2>Sign in to upload</h2>
          <p>You need to be signed in to upload videos.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="upload-page">
      <div className="upload-container">
        <div className="upload-header">
          <FiUpload className="upload-icon" />
          <h1>Upload Video</h1>
          <p>Share your content with the world</p>
        </div>

        {success && (
          <div className="upload-success">
            ✅ Video uploaded successfully! Redirecting...
          </div>
        )}

        {error && <div className="auth-error">{error}</div>}

        <form className="upload-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label><FiFilm /> Title</label>
            <input
              type="text"
              name="title"
              placeholder="Enter video title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label><FiFileText /> Description</label>
            <textarea
              name="description"
              placeholder="Describe your video..."
              value={form.description}
              onChange={handleChange}
              rows={4}
            />
          </div>

          <div className="form-group">
            <label><FiLink /> Video URL</label>
            <input
              type="url"
              name="video_url"
              placeholder="https://example.com/video.mp4"
              value={form.video_url}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label><FiLink /> Thumbnail URL</label>
            <input
              type="url"
              name="thumbnail_url"
              placeholder="https://example.com/thumbnail.jpg"
              value={form.thumbnail_url}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label><FiTag /> Category</label>
            <select name="category" value={form.category} onChange={handleChange}>
              <option value="general">General</option>
              <option value="animation">Animation</option>
              <option value="technology">Technology</option>
              <option value="automotive">Automotive</option>
              <option value="sci-fi">Sci-Fi</option>
              <option value="music">Music</option>
              <option value="education">Education</option>
              <option value="entertainment">Entertainment</option>
            </select>
          </div>

          <button type="submit" className="upload-btn" disabled={loading}>
            {loading ? 'Uploading...' : 'Upload Video'}
          </button>
        </form>
      </div>
    </div>
  )
}
