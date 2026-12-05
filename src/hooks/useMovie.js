import axios from 'axios';
import { useState, useEffect } from 'react';

const useMovie = (id) => {
    const [movie, setMovie] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchMovie = async () => {
            try {
                const { data } = await axios.get(`/api/movies/id/${id}`);
                setMovie(data);
                setError('');
            } catch(error) {
                setError(error.response?.data?.message || error.message);
            }
        };
        fetchMovie();
    }, [id]);

    return { movie, error };
}

export default useMovie;