import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiPlay, FiSearch, FiUser, FiLogOut, FiLogIn, FiHome, FiFilm } from 'react-icons/fi'
import { useState, useEffect } from 'react'

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  function handleSearch(e) {
    e.preventDefault()
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`)
      setSearchOpen(false)
      setSearchTerm('')
    }
  }

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  const isHome = location.pathname === '/'

  return (
    <nav className={`navbar ${scrolled || !isHome ? 'navbar-solid' : 'navbar-transparent'}`}>
      <div className="nav-left">
        <Link to="/" className="nav-logo">
          <FiPlay className="logo-icon" />
          <span className="logo-text">XStreams</span>
        </Link>
        <div className="nav-links">
          <Link to="/" className={`nav-link ${isHome ? 'active' : ''}`}>
            <FiHome /> Home
          </Link>
          <Link to="/search" className={`nav-link ${location.pathname === '/search' ? 'active' : ''}`}>
            <FiFilm /> Browse
          </Link>
        </div>
      </div>

      <div className="nav-right">
        {/* Search */}
        <div className={`nav-search-wrapper ${searchOpen ? 'open' : ''}`}>
          {searchOpen ? (
            <form className="nav-search-form" onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Titles, people, genres"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
                onBlur={() => !searchTerm && setSearchOpen(false)}
              />
            </form>
          ) : null}
          <button className="nav-icon-btn" onClick={() => setSearchOpen(!searchOpen)}>
            <FiSearch />
          </button>
        </div>

        {user ? (
          <div className="nav-user">
            <Link to="/profile" className="nav-avatar" title={profile?.username || 'Profile'}>
              <img
                src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${profile?.username || user.email}`}
                alt="avatar"
              />
            </Link>
            <div className="nav-dropdown">
              <Link to="/profile" className="dropdown-item">
                <FiUser /> Profile
              </Link>
              <button onClick={handleSignOut} className="dropdown-item">
                <FiLogOut /> Sign Out
              </button>
            </div>
          </div>
        ) : (
          <Link to="/login" className="nav-signin-btn">
            <FiLogIn /> Sign In
          </Link>
        )}
      </div>
    </nav>
  )
}
