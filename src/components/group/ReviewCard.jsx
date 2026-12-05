import useMovie from '../../hooks/useMovie';

function ReviewCard({review}) {
    const {movie, error} = useMovie(review.movie_id);

    return (
        <div className="card shadow-sm">
              {movie?.poster_path && (
                <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={movie.title}
                    className="card-img-top"
                    style={{width: '100%', height: 'auto'}}
                    />
                )
            }
            <div className="card-body">
                <h5 className="card-title">{ error ? 'Elokuvan lataus epäonnistui' : movie?.title ?? 'Ladataan elokuvaa...'}</h5>
                {movie?.release_date && (
                        <p className="text-muted mb-2">Julkaisuvuosi:{' '}{movie.release_date.slice(0, 4)}</p>
                    )}
                <p className="text-muted">Arvosana:{' '}{review.rating}/5</p>
                <p>{review.comment}</p>
            </div>
            <div className="card-footer bg-white">
                <small className="text-muted">Kirjoittanut:{' '}{review.username}</small>   
            </div>
        </div>
    );
}

export default ReviewCard;