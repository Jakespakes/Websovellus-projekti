import { useState, useEffect } from 'react';
import axios from 'axios';

const useFetchMovies = (query) => {
    const [movies, setMovies] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!query) {
            setMovies([]);
            setError("");
            return;
        }

        const fetchMovies = async () => {
            try {
                const { data } = await axios.get('/api/movies/search/movie', {
                    params: { q: query }
                });

                const results = data?.results;

                setMovies(results);
                setError("");
            } catch(err) {
                setError(err);
            }
        };

        fetchMovies();
    }, [query]);

    return { movies, error };
}

export default useFetchMovies;