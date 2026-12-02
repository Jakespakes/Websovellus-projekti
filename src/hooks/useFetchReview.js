import axios from 'axios';
import { useState, useEffect } from 'react';

const useFetchReview = (movie_id) => {
    const [oldReview, setoldReview] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const FetchReview = async () => {
            try {

                const { data } = await axios.get(`/api/review/user/${movie_id}`);

                setoldReview(data);
                setError(null);

            } catch (err) {
                setError(err)
            }
        }
        FetchReview();
    }, [movie_id])

    return { oldReview, error };
}
export default useFetchReview;