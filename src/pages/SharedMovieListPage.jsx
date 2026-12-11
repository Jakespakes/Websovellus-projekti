import { useParams, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import useMovie from '../hooks/useMovie';
import Moviemodal from '../components/home/moviecard/Moviemodal';
import useMovieCredits from '../hooks/useMovieCredits';
import './SharedMovieListPage.css';
import axios from 'axios';

export default function SharedMovieListPage() {

  const { listId } = useParams();
  const [data, setData] = useState(null);
  const location = useLocation();
  const isSharedRoute = location.pathname.includes('/lists/share/');

  useEffect(() => {
    async function loadList() {
    if (isSharedRoute) {
      const response = await axios.get(`/api/lists/share/${listId}`);
      setData(response.data);
      } else {
        const [listResponse, moviesResponse] = await Promise.all([axios.get(`/api/lists/${listId}`,
            {
              withCredentials: true
            }
          ),
          axios.get(`/api/lists/${listId}/movies`,
            {
              withCredentials: true
            }
          )
        ]);

      setData({
        list: listResponse.data,
        movies: moviesResponse.data
      });
    }
    }
    loadList();
  }, [listId, isSharedRoute]);

  function SharedMovieItem({ movieId }) {

  const { movie } = useMovie(movieId);
  const { credits } = useMovieCredits(movieId);
  const [selectedMovie, setSelectedMovie] = useState(false);

  if (!movie) {
    return null;
  }

  return (
    <>
    <div className="col-12 col-md-6 col-lg-4">
      <div className="card shared-movie-card h-100 shadow" onClick={() => setSelectedMovie(true)}>
        <img
          src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
          className="card-img-top"
          alt={movie.title}
        />
        <div className="card-body">
          <h5 className="card-title">{movie.title}</h5>
          <p className="card-text">{movie.release_date?.slice(0, 4)}</p>
        </div>
      </div>
    </div>
     {selectedMovie && credits && (
        <Moviemodal
          movie={credits}
          onClose={() => setSelectedMovie(false)}
        />
      )}
    </>
  );
}

  if (!data) {
    return <div>Ladataan...</div>;
  }

return (

  <div className="container py-5 mt-5 pt-5">
    <div className="row justify-content-center">
      <div className="col-lg-10">
        <div className="card shared-list-card shadow-lg mb-5">
          <div className="card-body">
            <h1 className="display-5">{data.list.name}</h1>
            <p className="lead">{data.list.description}</p>
            <span className={`badge ${data.list.is_public ? 'bg-success' : 'bg-secondary'}`}>
              {data.list.is_public ? 'Julkinen lista' : 'Yksityinen lista'}</span>
          </div>
        </div>
        <h2 className="mb-4 text-light">Elokuvat</h2>
        <div className="row g-4">
          {data.movies.map(movie => (
            <SharedMovieItem key={movie.id} movieId={movie.movie_id}/>
          ))}
        </div>
      </div>
    </div>
  </div>
);
}