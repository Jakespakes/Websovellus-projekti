import { useEffect, useState } from 'react';
import axios from 'axios';

export default function useGroupReviews(groupId) {

    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadReviews();
    }, [groupId]);

    async function loadReviews() {

        try {
            setLoading(true);
            setError(null);
            const response = await axios.get(`/api/groups/${groupId}/reviews`,
                    {
                        withCredentials: true
                    }
                );
            setReviews(response.data);

        } catch (error) {
            setError(error.response?.data?.error?.message || error.message);

        } finally {
            setLoading(false);
        }
    }

    return {
        reviews,
        loading,
        error,
        reloadReviews: loadReviews
    };

}