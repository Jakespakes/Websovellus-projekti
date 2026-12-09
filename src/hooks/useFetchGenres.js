import { useState, useEffect } from 'react';
import axios from "axios";

const useFetchGenres = (query) => {
    const [moviesByGenre, setMoviesByGenre] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!query) {
            setMoviesByGenre([]);
            setError('');
            return;
        }

        const fetchGenres = async () => {
            try {
                const { data } = await axios.get('/api/movies/search/genre', {
                    params: { q: query }
                });

                setMoviesByGenre(data);
                setError("");
            } catch(err) {
                setError(err);
            }
        };

        fetchGenres();
    }, [query]);

    return { moviesByGenre, error };
}

export default useFetchGenres;