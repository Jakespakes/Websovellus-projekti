import { useState, useEffect } from 'react'
import axios from 'axios'
import Moviecard from './moviecard/Moviecard.jsx'
import Personcard from './personcard/Personcard.jsx'
import "./Home.css"
import useFetchGenres from '../../hooks/useFetchGenres.js'
import useFetchMovies from '../../hooks/useFetchMovies.js'
import useFetchPersons from '../../hooks/useFetchPersons.js'
import useFetchYear from '../../hooks/useFetchYear.js'

export default function Home({ searchQuery, selectedSearchOption }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [genres, setGenres] = useState([]);
  const [showMovies, setShowMovies] = useState(false);
  
  // Find a match from the genres array with genreQuery
  const selectedGenre = genres.find(
    (genre) => genre.name.toLowerCase() === searchQuery.trim().toLowerCase()
  );

  const genreQuery = selectedSearchOption === "genres" ? selectedGenre?.id : null;
  const { moviesByGenre, error: genreError } = useFetchGenres(genreQuery);

  // When searching for movies process the query properly
  const movieQuery = selectedSearchOption === "movies" ? searchQuery.trim() : null;
  const { movies, error: movieError } = useFetchMovies(movieQuery);

  // When searching for persons process the query properly
  const personQuery = selectedSearchOption === "persons" ? searchQuery.trim() : null;
  const { persons, error: personError } = useFetchPersons(personQuery);

  // When searching for years process the query properly
  const yearQuery = selectedSearchOption === "date" ? searchQuery.trim() : null;
  const { movieByYear, error: yearError } = useFetchYear(yearQuery);

  // Set error message if there is an error in search
  const errorMessage = movieError?.message 
    || genreError?.message 
    || personError?.message 
    || yearError?.message
    || error;

  // useEffect for fetching genres through api
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await axios.get('/api/movies/genres');
        setGenres(response.data);
      } catch (err) {
        setError(err.message);
      }
    }

    fetchGenres();
  }, [])

  // async / useEffect for fetching popular movielist throuh api
  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get('/api/movies/popular');
      setData(response.data);
      setShowMovies(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData()
  }, [])
 
  if (loading) return <main><h1>Ladataan tietoja...</h1></main>;

  return (
    <div>
      {errorMessage ? (
        <p className="message error" role="alert">
          {errorMessage}
        </p>
      ) : null}

      {showMovies && (
        <>
          {selectedSearchOption === "persons" && (
            <div className="searched-person-list">
              <Personcard
                data={persons}
              />
            </div>
          )}

          {selectedSearchOption === "movies" && (
            <div className="searched-movies-list">
              <Moviecard
                data={movies}
                genres={genres}
              />
            </div>            
          )}

          {selectedSearchOption === "genres" && (
            <div className="searched-movies-list">
              <Moviecard
                data={moviesByGenre}
                genres={genres}
              />
            </div>
          )}

          {selectedSearchOption === "date" && (
            <div className="searched-movies-list">
              <Moviecard
                data={movieByYear}
                genres={genres}
              />
            </div>
          )}

          <div className="movieList">
            <h1>Suositut elokuvat</h1>
            <Moviecard
              data={data}
              genres={genres}
            />
          </div>
        </>
      )}
    </div>
  )
}