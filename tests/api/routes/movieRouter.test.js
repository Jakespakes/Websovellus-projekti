import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

// Stub the model so this route test does not need a running database.
vi.mock('../../../api/services/tmdbService.js', () => ({
    getPopularMovies: vi.fn(), getMovieById: vi.fn(), searchMovies: vi.fn(), searchGenres: vi.fn(), searchYear: vi.fn(), getMovieGenres: vi.fn()
}))

import { getPopularMovies, getMovieById, searchMovies, searchGenres, searchYear, getMovieGenres } from '../../../api/services/tmdbService';
import movieRouter from '../../../api/routes/movieRouter';

const app = express();
app.use('/api/movies', movieRouter);

describe('GET /api/movies/popular', () => {
    it('Returns a valid JSON response from TMDB popular endpoint', async () => {
        const movies = [{ id: 1, title: "odyssey" }];
        // Simulate the model returning rows from TMDB
        getPopularMovies.mockResolvedValue(movies);

        // Send an HTTP request through Express, the real router, and the controller
        const response = await request(app)
            .get('/api/movies/popular')
            .expect(200)
            .expect('Content-Type', /json/);

        // Confirm the endoipnt returns exactly the rows provided by the model
        expect(response.body).toEqual(movies);
    })
})

describe('GET /api/movies/id/:id', () => {
    it('uses the movie ID lookup service', async () => {
        const movie = { id: 62, title: "The Godfather" };
        getMovieById.mockResolvedValue(movie);

        const response = await request(app)
            .get('/api/movies/id?q=62')
            .expect(200)
            .expect('Content-Type', /json/);

        expect(getMovieById).toHaveBeenCalledWith('62');
        expect(response.body).toEqual(movie);
    });
});

describe('GET /api/movies/search/year', () => {
    it('uses the year-search service and returns its movie array', async () => {
        const movies = [{ id: 62, title: "The Godfather" }];
        searchYear.mockResolvedValue(movies);

        const response = await request(app)
            .get('/api/movies/search/year?q=1972')
            .expect(200)
            .expect('Content-Type', /json/);

        expect(searchYear).toHaveBeenCalledWith('1972');
        expect(response.body).toEqual(movies);
    });
});

describe('GET /api/movies/search/movie', () => {
    it('Returns a valid JSON response from TMDB search endpoint and uses the query that is put in as input', async () => {
        const searchedMovies = { page: 1, results: [{ id: 62, title: "The Godfather" }] };
        searchMovies.mockResolvedValue(searchedMovies);

        const query = "The Godfather"

        const response = await request(app) 
            .get(`/api/movies/search/movie?q=${query}`)
            .expect(200)
            .expect('Content-Type', /json/);

        expect(response.body).toEqual(searchedMovies);
    })
})

describe('GET /api/movies/genres', () => {
    it('Returns a valid JSON response from TMDB genres endpoint', async () => {
        const genres = [{ id: 202, name: "Action" }];
        getMovieGenres.mockResolvedValue(genres);

        const response = await request(app)
            .get('/api/movies/genres')
            .expect(200)
            .expect('Content-Type', /json/);

        expect(response.body).toEqual(genres);
    })
})