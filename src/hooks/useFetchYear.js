import { useState, useEffect } from 'react';
import axios from 'axios';

const useFetchYear = (query) => {
    const [movieByYear, setMovieByYear] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!query) {
            setMovieByYear([]);
            setError("");
            return;
        }

        const fetchMovies = async () => {
            try {
                const { data } = await axios.get('/api/movies/search/year', {
                    params: { q: query }
                });

                setMovieByYear(data);
                setError("");
            } catch(err) {
                setError(err);
            }
        };

        fetchMovies();
    }, [query]);

    return { movieByYear, error };
}

export default useFetchYear;