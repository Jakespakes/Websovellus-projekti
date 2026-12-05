import './Profilepage.css';
import useLists from '../../../hooks/useList.js';
import useListItems from '../../../hooks/useListItems.js';
import useMovie from '../../../hooks/useMovie.js';
import useMovieCredits from '../../../hooks/useMovieCredits.js';
import Moviemodal from '../moviecard/Moviemodal.jsx';
import { useState } from 'react';

function MovieListItem({ item }) {
    const { movie, error: movieError } = useMovie(item.movie_id);
    const { credits, creditsError } = useMovieCredits(item.movie_id);
    
    const [selectedMovie, setSelectedMovie] = useState(false);

    if (movieError) return (
        <p className="error-message">
            Elokuvan lataaminen epäonnistui {movieError.message}
        </p>
    );

    if (!movie) return (
        <p className="movie-list-item">
            Elokuvaa ladataan...
        </p>
    );

    return (
        <>
            <div className="movie-list-item">
                <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt="Elokuvan juliste"
                    onClick={() => setSelectedMovie(true)}
                />
                <p 
                    className="profile-page-movie-title"
                    onClick={() => setSelectedMovie(true)}
                >
                    {movie.title}
                </p>
            </div>

            {selectedMovie && credits && (
                <Moviemodal 
                    movie={credits}
                    onClose={() => setSelectedMovie(null)}
                />
            )}

            {selectedMovie && creditsError && (
                <p className='error-message'>
                    Elokuvien tietojen lataaminen epäonnistui. {creditsError.message}
                </p>
            )}
        </>
    );
}

function MovieList({ list }) {
    const { listItems, error } = useListItems(list.id);

    if (error) return (
        <p className="error-message">
            Elokuvan lataaminen epäonnistui: {error.message}
        </p>
    )

    return (
        <article className="list-item">
            <h4>{list.name}</h4>
            <p>{list.description}</p>
            <p>Julkinen: 
                {list.is_public ? "Kyllä" : "Ei"}
            </p>
            <p>Listan elokuvat:</p>
            {listItems.length === 0 ? (
                <h3>Ei ole vielä elokuvia</h3>
            ) : (
                listItems.map((item) => (
                    <MovieListItem key={item.id} item={item} />
                ))
            )}
        </article>
    );
}

export default function Profilepage({ user }) {
    const { lists, error } = useLists();

    if (error) return (
        <p className="error-message">
            Listojen haku epäonnistui: {error.message}
        </p>
    );

    return (
        <section className="profile-page">
            <div>
                <h2>Käyttäjän tiedot</h2>
                <p>Käyttäjänimi: {user.username}</p>
                <p>Sähköposti: {user.email}</p>
                <p>Sinun listat</p>
                <div className="list-listing">
                    {lists.map((list) => (
                        <MovieList key={list.id} list={list} />
                    ))}
                </div>
            </div>
        </section>
    );
}