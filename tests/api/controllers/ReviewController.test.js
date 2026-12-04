import { beforeEach, describe, expect, it, vi } from 'vitest'

// Mockataan service-kerros.
vi.mock('../../../api/services/reviewService.js', () => ({
    createReviewRecord: vi.fn(),
    getReview: vi.fn(),
    deleteReviewById: vi.fn(),
    updateReviewById: vi.fn()
}));

import { findReview, createReview, deleteReview, updateReview } from '../../../api/controllers/ReviewController.js';
import { getReview, createReviewRecord, deleteReviewById, updateReviewById } from '../../../api/services/reviewService.js';

const review = {
    user: { id: 1 },
    body: {
        id: 1,
        movie_id: 1,
        rating: 2,
        comment: "test comment"
    }
};

const reviewResult = {
    id: 1,
    user_id: 1,
    movie_id: 1,
    rating: 2,
    comment: "test comment"
};

beforeEach(() => {
    vi.clearAllMocks();
});

describe('createReview', () => {
    it('Creates a review and returns 201', async () => {
        createReviewRecord.mockResolvedValue({});

        const req = review;
        const res = {status: vi.fn().mockReturnThis(), json: vi.fn()};

        await createReview(req, res);

        expect(createReviewRecord).toHaveBeenCalledWith(1, 1, 2, "test comment");
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({ message: "Review created" });
    });

    it('Returns 500 when review creation fails', async () => {
        const error = new Error("Database error");
        createReviewRecord.mockRejectedValue(error);

        const req = review;
        const res = {status: vi.fn().mockReturnThis(), json: vi.fn()};

        await createReview(req, res);

        expect(createReviewRecord).toHaveBeenCalledWith(1, 1, 2, "test comment");
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: "Couldnt create the review",
            error: error.message
        });
    });
});

describe('findReview', () => {
    it('Finds a review and returns 200', async () => {
        getReview.mockResolvedValue(reviewResult);

        const req = { params: { id: 1 } };
        const res = {status: vi.fn().mockReturnThis(), json: vi.fn()};

        await findReview(req, res);

        expect(getReview).toHaveBeenCalledWith(1);
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(reviewResult);
    })

    it('Forwards service errors to the error middleware', async () => {
        const error = new Error("Database error");
        getReview.mockRejectedValue(error);

        const req = { params: { id: 23 } };
        const res = {status: vi.fn().mockReturnThis(), json: vi.fn()};
        const next = vi.fn();

        await findReview(req, res, next);

        expect(getReview).toHaveBeenCalledWith(23);
        expect(res.status).not.toHaveBeenCalled();
        expect(next).toHaveBeenCalledWith(error);
    });
});

describe('deleteReview', () => {
    it('Deletes a review and returns 200', async () => {
        deleteReviewById.mockResolvedValue(review);

        const req = { params: { id: 1 } };
        const res = {status: vi.fn().mockReturnThis(), json: vi.fn()};
        
        await deleteReview(req, res);

        expect(deleteReviewById).toHaveBeenCalledWith(1);
        expect(res.json).toHaveBeenCalledWith({
            message: "Review deleted"
        });
    });
});

describe('updateReview', () => {
    it('Updates the review succesfully and returns 201', async () => {
        updateReviewById.mockResolvedValue(review);

        const req = {
            user: { id: 1 },
            params: { id: 1 },
            body: {
                rating: 5,
                comment: "updated comment"
            }
        };
        const res = {status: vi.fn().mockReturnThis(), json: vi.fn()};

        await updateReview(req, res);

        expect(updateReviewById).toHaveBeenCalledWith(5, "updated comment", 1, 1);
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({ message: "Review updated succesfully" });
    });

    it('Throws 500 when review id is wrong', async () => {
        const error = new Error("Review id doesn't match");
        updateReviewById.mockRejectedValue(error);

        const req = {
            user: { id: 1 },
            params: { id: 23 },
            body: {
                rating: 5,
                comment: "updated comment"
            }
        };
        const res = {status: vi.fn().mockReturnThis(), json: vi.fn()};
        
        await updateReview(req, res);

        expect(updateReviewById).toHaveBeenCalledWith(
            5, "updated comment", 23, 1
        );
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ 
            message: "Updating review failed", 
            error: error.message 
        });
    });
});