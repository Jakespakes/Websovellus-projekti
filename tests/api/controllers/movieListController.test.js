
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Create mock functions before vi.mock is evaluated.
const mocks = vi.hoisted(() => ({
    getListByListId: vi.fn(),
    getUserLists: vi.fn(),
    getGroupLists: vi.fn(),
    getListMovies: vi.fn(),
    createPersonalList: vi.fn(),
    createGroupList: vi.fn(),
    addMovie: vi.fn(),
    editMovieList: vi.fn(),
    removeMovieList: vi.fn(),
    removeMovieFromList: vi.fn()
}))

// Replace the actual service functions with mock functions.
vi.mock('../../../api/services/movieListService.js', () => mocks)

import {
    getMovieList,
    getAllUserMovieLists,
    getGroupMovieLists,
    getMoviesFromMovieList,
    createPersonalMovieList,
    createGroupMovieList,
    addMovieToList,
    updateList,
    deleteList,
    deleteMovieFromList
} from '../../../../api/controllers/movieListController.js'

describe('MovieListController', () => {

    beforeEach(() => {
        vi.clearAllMocks()
    })

    // Tests for getMovieList
    describe('getMovieList', () => {

        it('should return a movie list', async () => {
            const list = {
                id: 1,
                name: 'Favorites',
                user_id: 1
            }

            const req = {
                params: { id: 1 },
                user: { id: 1 }
            }

            const res = {
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.getListByListId.mockResolvedValue(list)

            await getMovieList(req, res, next)

            expect(mocks.getListByListId).toHaveBeenCalledWith(1, 1)
            expect(res.json).toHaveBeenCalledWith(list)
            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to retrieve movie list')

            const req = {
                params: { id: 1 },
                user: { id: 1 }
            }

            const res = { json: vi.fn() }
            const next = vi.fn()

            mocks.getListByListId.mockRejectedValue(error)

            await getMovieList(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    // Tests for getAllUserMovieLists
    describe('getAllUserMovieLists', () => {

        it('should return all movie lists belonging to the user', async () => {
            const lists = [
                { id: 1, name: 'Favorites' },
                { id: 2, name: 'To Watch' }
            ]

            const req = {
                user: { id: 1 }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.getUserLists.mockResolvedValue(lists)

            await getAllUserMovieLists(req, res, next)

            expect(mocks.getUserLists).toHaveBeenCalledWith(1)
            expect(res.status).toHaveBeenCalledWith(200)
            expect(res.json).toHaveBeenCalledWith(lists)
            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to retrieve user lists')

            const req = { user: { id: 1 } }
            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }
            const next = vi.fn()

            mocks.getUserLists.mockRejectedValue(error)

            await getAllUserMovieLists(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    // Tests for getGroupMovieLists
    describe('getGroupMovieLists', () => {

        it('should return all movie lists belonging to a group', async () => {
            const lists = [
                { id: 1, group_id: 5, name: 'Favorites' },
                { id: 2, group_id: 5, name: 'To Watch' }
            ]

            const req = {
                params: { id: 5 },
                user: { id: 1 }
            }

            const res = { json: vi.fn() }
            const next = vi.fn()

            mocks.getGroupLists.mockResolvedValue(lists)

            await getGroupMovieLists(req, res, next)

            expect(mocks.getGroupLists).toHaveBeenCalledWith(5, 1)
            expect(res.json).toHaveBeenCalledWith(lists)
            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to retrieve group lists')

            const req = {
                params: { id: 5 },
                user: { id: 1 }
            }

            const res = { json: vi.fn() }
            const next = vi.fn()

            mocks.getGroupLists.mockRejectedValue(error)

            await getGroupMovieLists(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    // Tests for getMoviesFromMovieList
    describe('getMoviesFromMovieList', () => {

        it('should return all movies from a movie list', async () => {
            const movies = [
                { id: 1, movie_id: 100 },
                { id: 2, movie_id: 200 }
            ]

            const req = {
                params: { id: 5 },
                user: { id: 1 }
            }

            const res = { json: vi.fn() }
            const next = vi.fn()

            mocks.getListMovies.mockResolvedValue(movies)

            await getMoviesFromMovieList(req, res, next)

            expect(mocks.getListMovies).toHaveBeenCalledWith(5, 1)
            expect(res.json).toHaveBeenCalledWith(movies)
            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to retrieve movies')

            const req = {
                params: { id: 5 },
                user: { id: 1 }
            }

            const res = { json: vi.fn() }
            const next = vi.fn()

            mocks.getListMovies.mockRejectedValue(error)

            await getMoviesFromMovieList(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    // Tests for createPersonalMovieList
    describe('createPersonalMovieList', () => {

        it('should create a personal movie list and return status 201', async () => {
            const list = {
                id: 1,
                name: 'Favorites',
                description: 'My favorite movies',
                is_public: true
            }

            const req = {
                user: { id: 1 },
                body: {
                    name: 'Favorites',
                    description: 'My favorite movies',
                    isPublic: true
                }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.createPersonalList.mockResolvedValue(list)

            await createPersonalMovieList(req, res, next)

            expect(mocks.createPersonalList).toHaveBeenCalledWith(
                1,
                'Favorites',
                'My favorite movies',
                true
            )

            expect(res.status).toHaveBeenCalledWith(201)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Lista luotu',
                list
            })

            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to create personal list')

            const req = {
                user: { id: 1 },
                body: {
                    name: 'Favorites',
                    description: 'My favorite movies',
                    isPublic: true
                }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.createPersonalList.mockRejectedValue(error)

            await createPersonalMovieList(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    // Tests for createGroupMovieList
    describe('createGroupMovieList', () => {

        it('should create a group movie list and return status 201', async () => {
            const list = {
                id: 1,
                group_id: 5,
                name: 'Group Favorites',
                description: 'Our favorite movies',
                is_public: true
            }

            const req = {
                params: { id: 5 },
                user: { id: 1 },
                body: {
                    name: 'Group Favorites',
                    description: 'Our favorite movies',
                    isPublic: true
                }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.createGroupList.mockResolvedValue(list)

            await createGroupMovieList(req, res, next)

            expect(mocks.createGroupList).toHaveBeenCalledWith(
                5,
                1,
                'Group Favorites',
                'Our favorite movies',
                true
            )

            expect(res.status).toHaveBeenCalledWith(201)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ryhmälista luotu',
                list
            })

            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to create group list')

            const req = {
                params: { id: 5 },
                user: { id: 1 },
                body: {
                    name: 'Group Favorites',
                    description: 'Our favorite movies',
                    isPublic: true
                }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.createGroupList.mockRejectedValue(error)

            await createGroupMovieList(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    // Tests for addMovieToList
    describe('addMovieToList', () => {

        it('should add a movie to a list and return status 201', async () => {
            const item = {
                id: 1,
                list_id: 5,
                movie_id: 100,
                added_by: 1
            }

            const req = {
                params: { id: 5 },
                user: { id: 1 },
                body: { movieId: 100 }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.addMovie.mockResolvedValue(item)

            await addMovieToList(req, res, next)

            expect(mocks.addMovie).toHaveBeenCalledWith(5, 100, 1)
            expect(res.status).toHaveBeenCalledWith(201)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Elokuva lisätty',
                item
            })

            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to add movie')

            const req = {
                params: { id: 5 },
                user: { id: 1 },
                body: { movieId: 100 }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.addMovie.mockRejectedValue(error)

            await addMovieToList(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    // Tests for updateList
    describe('updateList', () => {

        it('should update a movie list and return it', async () => {
            const list = {
                id: 1,
                name: 'Updated Favorites',
                description: 'Updated description',
                is_public: false
            }

            const req = {
                params: { id: 1 },
                user: { id: 1 },
                body: {
                    name: 'Updated Favorites',
                    description: 'Updated description',
                    isPublic: false
                }
            }

            const res = { json: vi.fn() }
            const next = vi.fn()

            mocks.editMovieList.mockResolvedValue(list)

            await updateList(req, res, next)

            expect(mocks.editMovieList).toHaveBeenCalledWith(
                1,
                1,
                'Updated Favorites',
                'Updated description',
                false
            )

            expect(res.json).toHaveBeenCalledWith({
                message: 'Lista päivitetty',
                list
            })

            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to update movie list')

            const req = {
                params: { id: 1 },
                user: { id: 1 },
                body: {
                    name: 'Updated Favorites',
                    description: 'Updated description',
                    isPublic: false
                }
            }

            const res = { json: vi.fn() }
            const next = vi.fn()

            mocks.editMovieList.mockRejectedValue(error)

            await updateList(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    // Tests for deleteList
    describe('deleteList', () => {

        it('should delete a movie list and return a success message', async () => {
            const req = {
                params: { id: 1 },
                user: { id: 1 }
            }

            const res = { json: vi.fn() }
            const next = vi.fn()

            mocks.removeMovieList.mockResolvedValue(undefined)

            await deleteList(req, res, next)

            expect(mocks.removeMovieList).toHaveBeenCalledWith(1, 1)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Lista poistettu'
            })

            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to delete movie list')

            const req = {
                params: { id: 1 },
                user: { id: 1 }
            }

            const res = { json: vi.fn() }
            const next = vi.fn()

            mocks.removeMovieList.mockRejectedValue(error)

            await deleteList(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    // Tests for deleteMovieFromList
    describe('deleteMovieFromList', () => {

        it('should delete a movie from a list and return a success message', async () => {
            const req = {
                params: {
                    id: 5,
                    movieId: 100
                },
                user: { id: 1 }
            }

            const res = { json: vi.fn() }
            const next = vi.fn()

            mocks.removeMovieFromList.mockResolvedValue(undefined)

            await deleteMovieFromList(req, res, next)

            expect(mocks.removeMovieFromList).toHaveBeenCalledWith(
                5,
                100,
                1
            )

            expect(res.json).toHaveBeenCalledWith({
                message: 'Elokuva poistettu listalta'
            })

            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to remove movie from list')

            const req = {
                params: {
                    id: 5,
                    movieId: 100
                },
                user: { id: 1 }
            }

            const res = { json: vi.fn() }
            const next = vi.fn()

            mocks.removeMovieFromList.mockRejectedValue(error)

            await deleteMovieFromList(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })
})
