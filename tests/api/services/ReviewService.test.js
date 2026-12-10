import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../api/models/reviewModel.js', () => ({
        findReviewById: vi.fn(),
        createReviewQuery: vi.fn(),
        deleteReviewQuery: vi.fn(),
        updateReviewQuery: vi.fn()
    })
);

import { findReviewById, createReviewQuery, deleteReviewQuery, updateReviewQuery } from '../../../api/models/reviewModel.js';
import { getReview, createReviewRecord, deleteReviewById, updateReviewById } from '../../../api/services/reviewService.js';

// Mock review for all tests
const review = {rows: [{
    id: 1,
    user_id: 1,
    movie_id: 1,
    rating: 2,
    comment: "test comment"
}]}

// Clear mocks before each test
beforeEach(() => { 
    vi.clearAllMocks();
});

describe('getReview', () => {
    it('finds review by id', async () => {
        findReviewById.mockResolvedValue(review.rows[0]);
        const result = await getReview(1);
        expect(result.id).toBe(1);
        expect(findReviewById).toHaveBeenCalledOnce();
        expect(result).toMatchObject(review.rows[0]);
    })

    it('Returns undefined when value is undefined', async () => {
        findReviewById.mockResolvedValue(undefined);
        await expect(getReview(6)).resolves.toBeUndefined();
    })
});

describe('createReviewRecord', () => {
    it('creates review record', async () => {
        createReviewQuery.mockResolvedValue(review.rows[0]);
        await expect(createReviewRecord(1, 1, 2, "test comment"))
            .resolves.toMatchObject(review.rows[0]);
    })
});

describe('deleteReviewQuery', () => {
    it('deletes review record', async () => {
        deleteReviewQuery.mockResolvedValue(review.rows[0]);
        await expect(deleteReviewById(1))
            .resolves.toMatchObject(review.rows[0]);
    })
});

describe('updateReviewQuery', () => {
    it('updates review record', async () => {
        updateReviewQuery.mockResolvedValue(review.rows[0]);
        await expect(updateReviewById(1))
            .resolves.toMatchObject(review.rows[0]);
    })
});