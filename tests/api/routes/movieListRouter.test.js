
import { beforeEach, describe, expect, it, vi } from 'vitest'
import express from 'express'
import request from 'supertest'

// Create mock functions before vi.mock is evaluated.
const mocks = vi.hoisted(() => {
    const createHandler = (name) => vi.fn((req, res) => {
        res.status(200).json({ handler: name })
    })

    return {
        createPersonalMovieList: createHandler('createPersonalMovieList'),
        getAllUserMovieLists: createHandler('getAllUserMovieLists'),
        getMovieList: createHandler('getMovieList'),
        getMoviesFromMovieList: createHandler('getMoviesFromMovieList'),
        addMovieToList: createHandler('addMovieToList'),
        updateList: createHandler('updateList'),
        deleteList: createHandler('deleteList'),
        deleteMovieFromList: createHandler('deleteMovieFromList'),

        requireAuth: vi.fn((req, res, next) => next())
    }
})

// Mock controller functions.
vi.mock('../../../api/controllers/MovieListController.js', () => ({
    createPersonalMovieList: mocks.createPersonalMovieList,
    getAllUserMovieLists: mocks.getAllUserMovieLists,
    getMovieList: mocks.getMovieList,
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

import movieListRouter from '../../../../api/routes/MovieListRouter.js'

// Create an Express application for Supertest.
const app = express()

app.use(express.json())
app.use('/api/movie-lists', movieListRouter)

describe('MovieListRouter', () => {

    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('POST / should call createPersonalMovieList', async () => {
        const response = await request(app)
            .post('/api/movie-lists')

        expect(response.status).toBe(200)
        expect(response.body.handler).toBe('createPersonalMovieList')
        expect(mocks.createPersonalMovieList).toHaveBeenCalledOnce()
        expect(mocks.requireAuth).toHaveBeenCalledOnce()
    })

    it('GET / should call getAllUserMovieLists', async () => {
        const response = await request(app)
            .get('/api/movie-lists')

        expect(response.status).toBe(200)
        expect(response.body.handler).toBe('getAllUserMovieLists')
        expect(mocks.getAllUserMovieLists).toHaveBeenCalledOnce()
        expect(mocks.requireAuth).toHaveBeenCalledOnce()
    })

    it('POST /:id/movies should call addMovieToList', async () => {
        const response = await request(app)
            .post('/api/movie-lists/5/movies')

        expect(response.status).toBe(200)
        expect(response.body.handler).toBe('addMovieToList')
        expect(mocks.addMovieToList).toHaveBeenCalledOnce()
        expect(mocks.requireAuth).toHaveBeenCalledOnce()
    })

    it('GET /:id should call getMovieList', async () => {
        const response = await request(app)
            .get('/api/movie-lists/5')

        expect(response.status).toBe(200)
        expect(response.body.handler).toBe('getMovieList')
        expect(mocks.getMovieList).toHaveBeenCalledOnce()
        expect(mocks.requireAuth).toHaveBeenCalledOnce()
    })

    it('GET /:id/movies should call getMoviesFromMovieList', async () => {
        const response = await request(app)
            .get('/api/movie-lists/5/movies')

        expect(response.status).toBe(200)
        expect(response.body.handler).toBe('getMoviesFromMovieList')
        expect(mocks.getMoviesFromMovieList).toHaveBeenCalledOnce()
        expect(mocks.requireAuth).toHaveBeenCalledOnce()
    })

    it('PATCH /:id should call updateList', async () => {
        const response = await request(app)
            .patch('/api/movie-lists/5')

        expect(response.status).toBe(200)
        expect(response.body.handler).toBe('updateList')
        expect(mocks.updateList).toHaveBeenCalledOnce()
        expect(mocks.requireAuth).toHaveBeenCalledOnce()
    })

    it('DELETE /:id should call deleteList', async () => {
        const response = await request(app)
            .delete('/api/movie-lists/5')

        expect(response.status).toBe(200)
        expect(response.body.handler).toBe('deleteList')
        expect(mocks.deleteList).toHaveBeenCalledOnce()
        expect(mocks.requireAuth).toHaveBeenCalledOnce()
    })

    it('DELETE /:id/movies/:movieId should call deleteMovieFromList', async () => {
        const response = await request(app)
            .delete('/api/movie-lists/5/movies/100')

        expect(response.status).toBe(200)
        expect(response.body.handler).toBe('deleteMovieFromList')
        expect(mocks.deleteMovieFromList).toHaveBeenCalledOnce()
        expect(mocks.requireAuth).toHaveBeenCalledOnce()
    })
})
