import axios from 'axios';
import { useState, useEffect } from 'react';

const useMovieCredits = (id) => {
    const [credits, setCredits] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (id == null) return;
        
        const fetchMovieCredits = async () => {
            try {
                const { data } = await axios.get(`/api/movies/${id}/credits`);
                setCredits(data);
                setError(null);
            } catch(err) {
                setError(err);
            }
        };

        fetchMovieCredits();
    }, [id]);

    return { credits, error };
}

export default useMovieCredits;