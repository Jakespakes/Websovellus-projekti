import "./Moviemodal.css"
import Moviereview from "./Moviereview.jsx"
import Movielist from "./Movielist.jsx"


export default function Moviemodal({ movie, onClose }) {
    const director = movie.result.credits.crew.find(
        (member) => member.job === "Director"
    )
    const actors = movie.result.credits.cast.slice(0, 5)

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="movie-modal-content text-center"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    className="modal-close"
                    onClick={onClose}
                >
                    &times;
                </button>

                <h2>{movie.result.result.title}</h2>
                {movie.result.result.poster_path
                    ? (<img className="movie-poster-mobile" src={`https://image.tmdb.org/t/p/w500${movie.result.result.poster_path}`} alt={movie.result.result.title} />)
                    : (<p>Kuvaa ei ole saatavilla.</p>)}
                <div>
                    <p> Julkaistu: {
                        new Intl.DateTimeFormat("fi-FI").format(new Date(movie.result.result.release_date))}
                    </p>
                </div>
                <div>
                    <h3>Ohjaaja: {director?.name || "Ei löytynyt"}</h3>
                </div>
                <div>
                    <h3>Päänäyttelijät:</h3>
                    {actors.map((actor) => (
                        <div key={actor.cast_id}>
                            <p>{actor.name} näyttelee: {actor.character}</p>
                        </div>
                    ))}
                </div>
                <div>
                    {movie.result.result.genres.map((genre) => (
                        <span key={genre.id} className="p-2">
                            {genre.name}
                        </span>
                    ))}
                </div>
                <div>
                    <p className="mt-2">
                        {movie.result.result.overview}
                    </p>
                </div>
                <Moviereview 
                    movie_id={movie.result.result.id} 
                    onSubmit={(reviewData) => reviewData} 
                />
                
                <Movielist
                    movieId={movie.result.result.id}    
                />
            </div>
        </div>
    )
}