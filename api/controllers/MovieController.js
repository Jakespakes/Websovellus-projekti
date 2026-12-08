import { getPopularMovies, getMovieById, searchMovies, searchPerson, searchAnything, getMovieGenres, getMovieCredits, searchGenres, searchYear } from '../services/tmdbService.js'

export const fetchPopularMovies = async (req, res, next) => {
  try {
    const result = await getPopularMovies()
    res.status(200).json(result)
  } catch (error) {
    next(error)
  }
}

export const fetchSearchMoviesById = async (req, res, next) => {
  try {
    const result = await getMovieById(req.query.q);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const fetchSearchMoviesByName = async (req, res, next) => {
  try {
    const query = req.query.q;

    if (!query) {
      return res.json([]);
    }

    const result = await searchMovies(query);
    res.status(200).json(result);
  } catch(error) {
    next(error);
  }
}

export const fetchSearchPerson = async (req, res, next) => {
  try {
    const query = req.query.q;

    if (!query) {
      return res.json([]);
    }

    const result = await searchPerson(query);
    res.status(200).json(result);
  } catch(error) {
    next(error);
  }
}

export const fetchSearchGenres = async (req, res, next) => {
  try {
    const query = req.query.q;

    if (!query) {
      return res.json([]);
    }

    const result = await searchGenres(query);
    res.status(200).json(result);
  } catch(error) {
    next(error);
  }
}

export const fetchSearchYear = async (req, res, next) => {
  try {
    const query = req.query.q;

    if (!query) {
      return res.json([]);
    }

    const result = await searchYear(query);
    res.status(200).json(result);
  } catch(error) {
    next(error);
  }
}

export const fetchAnything = async (req, res, next) => {
  try {
    const query = req.query.q;
    const year = query.match(/\d+/g);

    if (!query) {
      return res.json([]);
    }

    const result = await searchAnything(query, year);
    res.status(200).json(result);
  } catch(error)  {
    next(error);
  }
}

export const fetchMovieGenres = async (req, res, next) => {
  try {
    const result = await getMovieGenres()
    res.status(200).json(result)
  } catch (error) {
    next(error)
  }
}

export const fetchMovieCredits = async (req, res, next) => {
  try {
    const id = req.params.id

    const result = await getMovieCredits(id)
    res.status(200).json({
      result
    })
  } catch (error) {
    next(error)
  }
}