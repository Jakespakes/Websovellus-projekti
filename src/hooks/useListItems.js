import axios from 'axios';
import { useState, useEffect } from 'react';

const useListItems = (id) => {
    const [listItems, setListItems] = useState([]);
    const [error, setError] = useState('');

    async function removeMovie(movieId) {
        await axios.delete(`/api/lists/${id}/movies/${movieId}`,
            {
                withCredentials: true
            }
        );
        const { data } = await axios.get(`/api/lists/${id}/movies`,
            {
                withCredentials: true
            }
        );
        setListItems(data);
    }

    useEffect(() => {
        const fetchListItems = async () => {
            try {
                const { data } = await axios.get(`/api/lists/${id}/movies`,
                {
                    withCredentials: true
                }
            );
                console.log(data);
                setListItems(data);
                setError('');
            } catch(error) {
                setError(err.response?.data?.message || err.message);
            }
        };
        fetchListItems();
    }, [id]);

    return { listItems, error, removeMovie };
}

export default useListItems;