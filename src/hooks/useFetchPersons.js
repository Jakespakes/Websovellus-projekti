import { useState, useEffect } from 'react';
import axios from 'axios';

const useFetchPersons = (query) => {
    const [persons, setPersons] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!query) {
            setPersons([]);
            setError("");
            return;
        }

        const fetchPersons = async () => {
            try {
                const { data } = await axios.get('/api/movies/search/person', {
                    params: { q: query }
                });

                const results = data?.results;

                setPersons(results);
                setError("");
            } catch(err) {
                setError(err);
            }
        };

        fetchPersons();
    }, [query]);

    return { persons, error };
}

export default useFetchPersons;