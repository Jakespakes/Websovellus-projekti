import { beforeEach, describe, expect, it, vi } from 'vitest'

// Vitest hoists vi.mock() before imports, so hoisted() makes the query mock
// available to the mock factory before the test module is evaluated.
const { query } = vi.hoisted(() => ({
  query: vi.fn()
}))

// Replace the real PostgreSQL pool so this unit test never connects to a database.
vi.mock('../../../api/models/db.js', () => ({
  pool: { query }
}))

// Import the model after declaring the database mock.
import { findReviewById, createReviewQuery, updateReviewQuery, deleteReviewQuery } from '../../../api/models/reviewModel.js';

describe('findReviewById', () => {
    beforeEach(() => {
        // Keep call history and configured responses isolated between tests.
        query.mockReset()
    })

    it('returns the review', async () => {
        const result = {rows: [{
            user_id: 1, 
            movie_id: 1, 
            rating: 2, 
            comment: "test"
        }]};

        // Simulate the shape returned by pg's pool.query().
        query.mockResolvedValue(result);
        const review = await findReviewById(1);
        
        expect(query).toHaveBeenCalledOnce();
        expect(review).toEqual(result.rows[0]);
    });
});

describe('createReviewQuery', () => {
    beforeEach(() => {
        // Keep call history and configured responses isolated between tests.
        query.mockReset()
    })

    it('creates the review', async () => {
        const result = {rows: [{
            user_id: 1, 
            movie_id: 1, 
            rating: 2, 
            comment: "test"
        }]};

        // Simulate the shape returned by pg's pool.query().
        query.mockResolvedValue(result);
        const review = await createReviewQuery(result);

        expect(query).toHaveBeenCalled();
        expect(review).toEqual(result.rows[0]);
    });
});

describe('updateReviewQuery', () => {
    beforeEach(() => {
        // Keep call history and configured responses isolated between tests.
        query.mockReset()
    })

    it('updates the review', async () => {
        const updatedReviewResult = {rows: [{
            rating: 4,
            comment: "updated",
            user_id: 1,
            movie_id: 1
        }]}

        query.mockResolvedValueOnce({ rows: [updatedReviewResult.rows[0]] });
        const updatedReview = await updateReviewQuery(4, "updated", 1, 1);        
        
        expect(query).toHaveBeenCalledWith(
            'UPDATE reviews SET rating = $1, comment = $2 WHERE id = $3 AND user_id = $4',
            [4, "updated", 1, 1]
        );
        expect(updatedReview).toEqual(updatedReviewResult.rows[0]);
    });
});

describe('deleteReviewQuery', () => {
    beforeEach(() => {
        // Keep call history and configured responses isolated between tests.
        query.mockReset()
    })

    it('deletes the review', async () => {
        const deletedReview = {
            id: 1,
            user_id: 1,
            movie_id: 1,
            rating: 2,
            comment: "test"
        };

        query.mockResolvedValueOnce({ rows: [deletedReview] });
        const result = await deleteReviewQuery(1);

        expect(query).toHaveBeenCalledOnce();
        expect(query).toHaveBeenCalledWith(
            'DELETE FROM reviews WHERE id = $1 RETURNING id, user_id, movie_id, rating, comment',
            [1]
        );
        expect(result).toEqual(deletedReview);
    });
});