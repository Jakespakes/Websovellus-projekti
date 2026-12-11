import axios from 'axios'
import { useState } from 'react'
import { useAuth } from '../../Authprovider/Authprovider'
import useFetchReview from '../../../hooks/useFetchReview'
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';

export default function Moviereview({ movie_id, onSubmit }) {
    const { user, loading } = useAuth()
    const { oldReview, error: fetchError } = useFetchReview(movie_id)

    const [comment, setComment] = useState("")
    const [rating, setRating] = useState(0)
    const [madeReview, setmadeReview] = useState(false)
    const [error, setError] = useState("");
    const [response, setResponse] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (rating === 0 || comment.trim() === "") {
            return
        }

        try {
            const fetchResponse = await axios.post("/api/review/create", {
                movie_id,
                rating,
                comment
            })

            setResponse(fetchResponse);
            setRating(0)
            setComment("")
            setmadeReview(true)
        } catch (error) {
            setError(error.message);
        } finally {
            onSubmit({
                movie_id,
                rating,
                comment
            })
        }
    }

    const starIcon = (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="#FFD700">
            <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
        </svg>
    );

    const emptyStarIcon = (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
    )

    if (loading) {
        return <p>Tarkistetaan kirjautumistietoja...</p>
    }

    if (!user) {
        return <p>Kirjaudu sisään jättääksesi arvostelun.</p>
    }

    if (fetchError) {
        return (
            <div className='alert alert-danger mt-3'>
                {fetchError.message}
            </div>
        )
    }

    if (oldReview) {
        return (
            <div className="light d-flex flex-column align-items-center">
                <h3> Olet jo tehnyt arvostelun! </h3>
                <div className='d-flex jutsify-content-center'>
                {[1, 2, 3, 4, 5].map((star) =>
                    <span key={star}>
                        {star <= oldReview.rating ? starIcon : emptyStarIcon}
                    </span>
                )}
                </div>
                <div className='alert alert-light mt-2 align-items-center justify-content-center w-50'> 
                    {oldReview.comment} 
                </div>
            </div>
        )
    }

    if (madeReview) {
        return (
            <h3> Kiitos arvostelusta! </h3>
        )
    } else {
        return (
            <>
            <Form onSubmit={handleSubmit}>
                <h3> Jätä arvostelu! </h3>

                <div className="d-flex align-items-center justify-content-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) =>
                        <button
                            key={star}
                            className="btn p-0 border-0 bg-transparent"
                            type="button"
                            aria-label={`${star} tähteä`}
                            onClick={() => setRating(star)}
                        >
                            {star <= rating ? starIcon : emptyStarIcon}
                        </button>
                    )}
                </div>
                <Form.Group className='mb3' controlId="formBasicDescription">
                    <Form.Label className='text-light'>
                        Arvostelun sisältö
                    </Form.Label>
                    <Form.Control
                        className='mb-3'
                        as="textarea" rows={3}
                        placeholder="Kirjoita tänne."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                </Form.Group>
                <Button 
                    type="submit"
                    variant="success" 
                >
                    Tallenna arvostelu
                </Button>
            </Form>

            {response && (
                <div className='alert alert-primary mt-3'>
                    {response.message}
                </div>
            )}

            {error && (
                <div className='alert alert-danger mt-3'>
                    {error}
                </div>
            )}
            </>
        )
    }

}
