import { useState, useEffect } from 'react'
import './App.css'

const API_KEY = import.meta.env.VITE_TMDB_API_KEY
const BASE_URL = 'https://api.themoviedb.org/3'
const IMG_URL = 'https://image.tmdb.org/t/p/w500'

function SkeletonCard() {
  return (
    <div className="card skeleton">
      <div className="skeleton-img" />
      <div className="card-info">
        <div className="skeleton-text" />
        <div className="skeleton-text short" />
      </div>
    </div>
  )
}

function App() {
  const [movies, setMovies] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [genres, setGenres] = useState([])
  const [selectedGenre, setSelectedGenre] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchGenres()
  }, [])

  useEffect(() => {
    if (search.trim() === '') {
      fetchPopular(page, selectedGenre)
    } else {
      fetchSearch(search, page)
    }
  }, [page, selectedGenre])

  const fetchGenres = async () => {
    const res = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=es-CO`)
    const data = await res.json()
    setGenres(data.genres)
  }

  const fetchPopular = async (p = 1, genre = '') => {
  setLoading(true)
  const genreParam = genre ? `&with_genres=${genre}` : ''
  const res = await fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&language=es-CO&sort_by=popularity.desc&page=${p}${genreParam}`)
  const data = await res.json()
  setMovies(data.results)
  setTotalPages(Math.min(data.total_pages, 500))
  setLoading(false)
}

  const fetchSearch = async (query, p = 1) => {
    setLoading(true)
    const res = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}&language=es-CO&page=${p}`)
    const data = await res.json()
    setMovies(data.results)
    setTotalPages(Math.min(data.total_pages, 500))
    setLoading(false)
  }

  const handleSearch = (e) => {
    const value = e.target.value
    setSearch(value)
    setPage(1)
    setSelectedGenre('')
    if (value.trim() === '') {
      fetchPopular(1, '')
    } else {
      fetchSearch(value, 1)
    }
  }

  const handleGenre = (e) => {
    setSelectedGenre(e.target.value)
    setSearch('')
    setPage(1)
  }

  const handleCardClick = async (id) => {
    const res = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=es-CO`)
    const data = await res.json()
    setSelected(data)
  }

  const closeDetail = () => setSelected(null)

  const handlePrev = () => setPage(p => Math.max(p - 1, 1))
  const handleNext = () => setPage(p => Math.min(p + 1, totalPages))

  return (
    <div className="app">
      <header>
        <h1>🎬 MovieSearch</h1>
        <div className="controls">
          <input
            type="text"
            placeholder="Buscar película..."
            value={search}
            onChange={handleSearch}
          />
          <select value={selectedGenre} onChange={handleGenre}>
            <option value="">Todos los géneros</option>
            {genres.map(g => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </div>
      </header>

      {loading ? (
        <div className="grid">
          {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : movies.length === 0 ? (
        <div className="empty">
          <p>😕 No se encontraron películas para "<strong>{search}</strong>"</p>
        </div>
      ) : (
        <>
          <div className="grid">
            {movies.map(movie => (
              <div className="card" key={movie.id} onClick={() => handleCardClick(movie.id)}>
                <img
                  src={movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/500x750?text=Sin+imagen'}
                  alt={movie.title}
                />
                <div className="card-info">
                  <h3>{movie.title}</h3>
                  <span>⭐ {movie.vote_average?.toFixed(1)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="pagination">
            <button onClick={handlePrev} disabled={page === 1}>← Anterior</button>
            <span>Página {page} de {totalPages}</span>
            <button onClick={handleNext} disabled={page === totalPages}>Siguiente →</button>
          </div>
        </>
      )}

      {selected && (
        <div className="modal-overlay" onClick={closeDetail}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="close-btn" onClick={closeDetail}>✕</button>
            <div className="modal-content">
              <img
                src={selected.poster_path ? IMG_URL + selected.poster_path : 'https://via.placeholder.com/500x750?text=Sin+imagen'}
                alt={selected.title}
              />
              <div className="modal-info">
                <h2>{selected.title}</h2>
                <p className="tagline">{selected.tagline}</p>
                <p className="overview">{selected.overview}</p>
                <div className="details">
                  <span>⭐ {selected.vote_average?.toFixed(1)}</span>
                  <span>📅 {selected.release_date}</span>
                  <span>⏱ {selected.runtime} min</span>
                </div>
                <div className="genres">
                  {selected.genres?.map(g => (
                    <span className="genre-tag" key={g.id}>{g.name}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App