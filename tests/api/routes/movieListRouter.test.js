
import { beforeEach, describe, expect, it, vi } from 'vitest'
import express from 'express'
import request from 'supertest'

// Create mock handlers before vi.mock is evaluated.
const mocks = vi.hoisted(() => ({
    createPersonalMovieList: vi.fn(),
    getAllUserMovieLists: vi.fn(),
    getMovieList: vi.fn(),
    getPublicMovieList: vi.fn(),
    getMoviesFromMovieList: vi.fn(),
    addMovieToList: vi.fn(),
    updateList: vi.fn(),
    deleteList: vi.fn(),
    deleteMovieFromList: vi.fn(),
    requireAuth: vi.fn((req, res, next) => next())
}))

// Mock all controller functions.
vi.mock('../../../api/controllers/MovieListController.js', () => ({
    createPersonalMovieList: mocks.createPersonalMovieList,
    getAllUserMovieLists: mocks.getAllUserMovieLists,
    getMovieList: mocks.getMovieList,
    getPublicMovieList: mocks.getPublicMovieList,
    getMoviesFromMovieList: mocks.getMoviesFromMovieList,
    addMovieToList: mocks.addMovieToList,
    updateList: mocks.updateList,
    deleteList: mocks.deleteList,
    deleteMovieFromList: mocks.deleteMovieFromList
}))

// Mock authentication middleware.
vi.mock('../../../api/middleware/requireAuth.js', () => ({
    default: mocks.requireAuth
}))

import movieListRouter from '../../../api/routes/movieListRouter.js'

describe('movieListRouter', () => {
    let app

    beforeEach(() => {
        vi.clearAllMocks()

        // Create a fresh Express app for every test.
        app = express()
        app.use(express.json())
        app.use('/api/movie-lists', movieListRouter)

        // Give every controller a simple response.
        Object.values(mocks).forEach(handler => {
            if (handler !== mocks.requireAuth) {
                handler.mockImplementation((req, res) => {
                    res.status(200).json({ success: true })
                })
            }
        })
    })

    it('handles POST /', async () => {
        await request(app).post('/api/movie-lists/').expect(200)

        expect(mocks.createPersonalMovieList).toHaveBeenCalled()
        expect(mocks.requireAuth).toHaveBeenCalled()
    })

    it('handles GET /', async () => {
        await request(app).get('/api/movie-lists/').expect(200)

        expect(mocks.getAllUserMovieLists).toHaveBeenCalled()
        expect(mocks.requireAuth).toHaveBeenCalled()
    })

    it('handles GET /share/:id without authentication', async () => {
        await request(app).get('/api/movie-lists/share/1').expect(200)

        expect(mocks.getPublicMovieList).toHaveBeenCalled()
        expect(mocks.requireAuth).not.toHaveBeenCalled()
    })

    it('handles POST /:id/movies', async () => {
        await request(app).post('/api/movie-lists/1/movies').expect(200)

        expect(mocks.addMovieToList).toHaveBeenCalled()
        expect(mocks.requireAuth).toHaveBeenCalled()
    })

    it('handles GET /:id', async () => {
        await request(app).get('/api/movie-lists/1').expect(200)

        expect(mocks.getMovieList).toHaveBeenCalled()
        expect(mocks.requireAuth).toHaveBeenCalled()
    })

    it('handles GET /:id/movies', async () => {
        await request(app).get('/api/movie-lists/1/movies').expect(200)

        expect(mocks.getMoviesFromMovieList).toHaveBeenCalled()
        expect(mocks.requireAuth).toHaveBeenCalled()
    })

    it('handles PATCH /:id', async () => {
        await request(app).patch('/api/movie-lists/1').expect(200)

        expect(mocks.updateList).toHaveBeenCalled()
        expect(mocks.requireAuth).toHaveBeenCalled()
    })

    it('handles DELETE /:id', async () => {
        await request(app).delete('/api/movie-lists/1').expect(200)

        expect(mocks.deleteList).toHaveBeenCalled()
        expect(mocks.requireAuth).toHaveBeenCalled()
    })

    it('handles DELETE /:id/movies/:movieId', async () => {
        await request(app).delete('/api/movie-lists/1/movies/10').expect(200)

        expect(mocks.deleteMovieFromList).toHaveBeenCalled()
        expect(mocks.requireAuth).toHaveBeenCalled()
    })
})
