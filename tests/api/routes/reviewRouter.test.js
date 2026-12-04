import express from 'express';
import cookieParser from 'cookie-parser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AuthenticateUser from '../../AuthenticateUser.js';

vi.mock('../../../api/services/reviewService.js', () => ({
    createReviewRecord: vi.fn(),
    getReview: vi.fn(),
    updateReviewById: vi.fn(),
    deleteReviewById: vi.fn()
}));

vi.mock('../../../api/services/authService.js', () => ({
    authenticateUser: vi.fn()
}));

vi.mock('../../../api/models/userModel.js', () => ({
    findUserById: vi.fn()
}));

import errorHandler from '../../../api/middleware/errorHandler.js';
import { authenticateUser } from '../../../api/services/authService.js';
import { findUserById } from '../../../api/models/userModel.js';
import { createReviewRecord, getReview, updateReviewById, deleteReviewById } from '../../../api/services/reviewService.js';
import reviewRouter from '../../../api/routes/reviewRouter.js';
import authRouter from '../../../api/routes/authRouter.js';

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use('/api/review', reviewRouter);
app.use('/api/auth', authRouter);
app.use(errorHandler);

beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('JWT_SECRET', 'review-route-test-secret');
});

afterEach(() => {
    vi.unstubAllEnvs();
});

const review = { 
    movie_id: 1, 
    rating: 2, 
    comment: 'test comment'
};

describe('POST /api/review/create', () => {
    it('Creates a new review', async () => {
        // Function that mocks authenticating a test user
        const agent = await AuthenticateUser({
            app, authenticateUser, findUserById
        });

        createReviewRecord.mockResolvedValue({});
        const response = await agent
            .post('/api/review/create')
            .send(review)
            .expect(201)
            .expect('Content-type', /json/);

        expect(response.body).toEqual({ message: "Review created" });
        expect(createReviewRecord).toHaveBeenCalledWith(1, 1, 2, 'test comment');
    });

    it('Returns 500 when review creation fails', async () => {
        // Function that mocks authenticating a test user
        const agent = await AuthenticateUser({
            app, authenticateUser, findUserById
        });

        const error = new Error('Review already exists');
        createReviewRecord.mockRejectedValue(error);

        const response = await agent
            .post('/api/review/create')
            .send(review)
            .expect(500)
            .expect('Content-type', /json/);

        expect(response.body).toEqual({
            message: "Couldnt create the review",
            error: error.message
        });
        expect(createReviewRecord).toHaveBeenCalledWith(1, 1, 2, 'test comment');
    });
});

describe('GET /api/review/id', () => {
    it("Returns a valid review", async () => {
        // Function that mocks authenticating a test user
        const agent = await AuthenticateUser({ 
            app, authenticateUser, findUserById 
        });

        getReview.mockResolvedValue(review);
        const response = await agent
            .get('/api/review/1')
            .expect(200)
            .expect('Content-type', /json/);

        expect(response.body).toEqual(review);
        expect(getReview).toHaveBeenCalledWith("1");
    });

    it("Returns 500 when finding review fails", async () => {
        // Function that mocks authenticating a test user
        const agent = await AuthenticateUser({ 
            app, authenticateUser, findUserById 
        });

        const error = new Error("Couldn't find the review");
        getReview.mockRejectedValue(error);
        const response = await agent
            .get('/api/review/1')
            .expect(500)
            .expect('Content-type', /json/);

        expect(response.status).toEqual(500);
        expect(getReview).toHaveBeenCalledWith("1");
    });
});

describe('DELETE /api/review/delete', () => {
    it('Returns a valid response after deletion', async () => {
        const agent = await AuthenticateUser({ 
            app, authenticateUser, findUserById 
        });

        deleteReviewById.mockResolvedValue(1);
        const response = await agent
            .delete('/api/review/delete/1')
            .expect(200)
            .expect('Content-type', /json/);

        expect(response.body).toEqual({ message: "Review deleted" });
        expect(deleteReviewById).toHaveBeenCalledWith('1');
    });
});

describe('UPDATE /api/review/update/1', () => {
    it('Returns a valid response after updating a review', async () => {
        const agent = await AuthenticateUser({ 
            app, authenticateUser, findUserById 
        });

        updateReviewById.mockResolvedValue(1);
        const response = await agent
            .patch('/api/review/update/1')
            .send({ rating: 4, comment: "updated comment" })
            .expect(201)
            .expect('Content-type', /json/);

        expect(response.body).toEqual({ message: "Review updated succesfully" });
        expect(updateReviewById).toHaveBeenCalledWith(4, "updated comment", "1", 1);
    });

    it('Throws an error when updating a review fails', async () => {
        const agent = await AuthenticateUser({ 
            app, authenticateUser, findUserById 
        });

        const error = new Error('Updating review failed');
        updateReviewById.mockRejectedValue(error);
        const response = await agent
            .patch('/api/review/update/1')
            .send({ rating: 4, comment: "updated comment" })
            .expect(500)
            .expect('Content-type', /json/);

        expect(response.status).toEqual(500);
        expect(response.body).toEqual({
            message: "Updating review failed",
            error: error.message
        });
        expect(updateReviewById).toHaveBeenCalledWith(4, "updated comment", "1", 1);
    });
});