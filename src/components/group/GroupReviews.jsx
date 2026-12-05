import useGroupReviews from '../../hooks/useGroupReviews';
import ReviewCard from './ReviewCard';

function GroupReviews({groupId}) {

    const {reviews, loading, error } = useGroupReviews(groupId);

    if (loading) {
        return (
            <div className="card">
                <div className="card-body text-center">
                    <div className="spinner-border" role="status"/>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="alert alert-danger">{error}</div>
        );
    }

    return (
        <div className="card shadow-sm">
            <div className="card-body">
                <h2 className="mb-4">Elokuva-arvostelut</h2>
                {reviews.length === 0 ? (
                        <div className="alert alert-info">Ryhmässä ei ole vielä arvosteluja</div>)
                    : (
                        <div className="row g-3">
                            {reviews.map(review => (
                                        <div key={review.id} className="col-12 col-md-6 col-xl-3">
                                            <ReviewCard review={review}/>
                                        </div>
                                    ))}
                        </div>
                    )}
            </div>
        </div>
    );
}

export default GroupReviews;