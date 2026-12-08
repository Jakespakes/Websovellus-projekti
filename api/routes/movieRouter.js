import { Router } from 'express'
import { 
    fetchPopularMovies, 
    fetchSearchMoviesById,
    fetchSearchMoviesByName, 
    fetchMovieGenres, 
    fetchMovieCredits, 
    fetchSearchPerson, 
    fetchAnything, 
    fetchSearchGenres, 
    fetchSearchYear
} from '../controllers/MovieController.js'

const router = Router()

router.get('/popular', fetchPopularMovies)
router.get('/id', fetchSearchMoviesById)
router.get('/search/year', fetchSearchYear)
router.get('/search/genre', fetchSearchGenres)
router.get('/search/person', fetchSearchPerson)
router.get('/search/movie', fetchSearchMoviesByName)
router.get('/search', fetchAnything)
router.get('/genres', fetchMovieGenres)
router.get('/:id/credits', fetchMovieCredits)

export default router