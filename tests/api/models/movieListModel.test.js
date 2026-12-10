
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Create mock functions before vi.mock is evaluated.
const mocks = vi.hoisted(() => ({
    pool: {
        query: vi.fn()
    }
}))

// Replace the actual database connection with our mock.
vi.mock('../../../api/models/db.js', () => ({
    pool: mocks.pool
}))

import {
    createMovieList,
    getMovieListByListId,
    getMovieListsByUserId,
    getMovieListsByMemberUserId,
    getMovieListsByGroupId,
    getMovieListItems,
    addMovieToList,
    deleteMovieFromList,
    updateMovieList,
    deleteMovieList
} from '../../../api/models/movieListModel.js'

describe('MovieListModel', () => {

    beforeEach(() => {
        vi.clearAllMocks()
    })

    // Tests for createMovieList
    describe('createMovieList', () => {

        it('should create a movie list and return it', async () => {
            const movieList = {
                id: 1,
                user_id: 1,
                group_id: 5,
                created_by: 1,
                name: 'My Movies',
                description: 'Movies to watch',
                is_public: true
            }

            mocks.pool.query.mockResolvedValue({
                rows: [movieList]
            })

            const result = await createMovieList(
                1, 5, 1, 'My Movies', 'Movies to watch', true
            )

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('INSERT INTO movie_lists'),
                [1, 5, 1, 'My Movies', 'Movies to watch', true]
            )

            expect(result).toEqual(movieList)
        })

        it('should return undefined when no movie list is created', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await createMovieList(
                1, 5, 1, 'My Movies', 'Movies to watch', true
            )

            expect(result).toBeUndefined()
        })
    })

    // Tests for getMovieListByListId
    describe('getMovieListByListId', () => {

        it('should return a movie list by its ID', async () => {
            const movieList = {
                id: 1,
                name: 'My Movies',
                user_id: 1
            }

            mocks.pool.query.mockResolvedValue({
                rows: [movieList]
            })

            const result = await getMovieListByListId(1)

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('SELECT * FROM movie_lists'),
                [1]
            )

            expect(result).toEqual(movieList)
        })

        it('should return undefined when the movie list does not exist', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await getMovieListByListId(999)

            expect(result).toBeUndefined()
        })
    })

    // Tests for getMovieListsByUserId
    describe('getMovieListsByUserId', () => {

        it('should return all movie lists belonging to a user', async () => {
            const movieLists = [
                { id: 1, user_id: 1, name: 'Favorites' },
                { id: 2, user_id: 1, name: 'To Watch' }
            ]

            mocks.pool.query.mockResolvedValue({
                rows: movieLists
            })

            const result = await getMovieListsByUserId(1)

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('WHERE user_id = $1'),
                [1]
            )

            expect(result).toEqual(movieLists)
        })

        it('should return an empty array when the user has no movie lists', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await getMovieListsByUserId(1)

            expect(result).toEqual([])
        })
    })

    // Tests for getMovieListsByMemberUserId
    describe('getMovieListsByMemberUserId', () => {

        it('should return movie lists belonging to groups the user is a member of', async () => {
            const movieLists = [
                { id: 1, group_id: 5, name: 'Group Favorites' },
                { id: 2, group_id: 7, name: 'Watch Together' }
            ]

            mocks.pool.query.mockResolvedValue({
                rows: movieLists
            })

            const result = await getMovieListsByMemberUserId(1)

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('JOIN group_members'),
                [1]
            )

            expect(result).toEqual(movieLists)
        })

        it('should return an empty array when the user has no group movie lists', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await getMovieListsByMemberUserId(1)

            expect(result).toEqual([])
        })
    })

    // Tests for getMovieListsByGroupId
    describe('getMovieListsByGroupId', () => {

        it('should return all movie lists belonging to a group', async () => {
            const movieLists = [
                { id: 1, group_id: 5, name: 'Favorites' },
                { id: 2, group_id: 5, name: 'To Watch' }
            ]

            mocks.pool.query.mockResolvedValue({
                rows: movieLists
            })

            const result = await getMovieListsByGroupId(5)

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('WHERE group_id = $1'),
                [5]
            )

            expect(result).toEqual(movieLists)
        })

        it('should return an empty array when the group has no movie lists', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await getMovieListsByGroupId(5)

            expect(result).toEqual([])
        })
    })

    // Tests for getMovieListItems
    describe('getMovieListItems', () => {

        it('should return all movies belonging to a movie list', async () => {
            const items = [
                {
                    id: 1,
                    movie_id: 100,
                    added_by: 1,
                    username: 'testuser'
                },
                {
                    id: 2,
                    movie_id: 200,
                    added_by: 2,
                    username: 'anotheruser'
                }
            ]

            mocks.pool.query.mockResolvedValue({
                rows: items
            })

            const result = await getMovieListItems(1)

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('FROM movie_list_items'),
                [1]
            )

            expect(result).toEqual(items)
        })

        it('should return an empty array when the movie list has no items', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await getMovieListItems(1)

            expect(result).toEqual([])
        })
    })

    // Tests for addMovieToList
    describe('addMovieToList', () => {

        it('should add a movie to a list and return the created item', async () => {
            const item = {
                id: 1,
                list_id: 5,
                movie_id: 100,
                added_by: 1
            }

            mocks.pool.query.mockResolvedValue({
                rows: [item]
            })

            const result = await addMovieToList(5, 100, 1)

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('INSERT INTO movie_list_items'),
                [5, 100, 1]
            )

            expect(result).toEqual(item)
        })

        it('should return undefined when no movie is added', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await addMovieToList(5, 100, 1)

            expect(result).toBeUndefined()
        })
    })

    // Tests for deleteMovieFromList
    describe('deleteMovieFromList', () => {

        it('should delete a movie from a list and return the deleted item', async () => {
            const item = {
                id: 1,
                list_id: 5,
                movie_id: 100,
                added_by: 1
            }

            mocks.pool.query.mockResolvedValue({
                rows: [item]
            })

            const result = await deleteMovieFromList(5, 100)

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('DELETE FROM movie_list_items'),
                [5, 100]
            )

            expect(result).toEqual(item)
        })

        it('should return undefined when the movie does not exist in the list', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await deleteMovieFromList(5, 999)

            expect(result).toBeUndefined()
        })
    })

    // Tests for updateMovieList
    describe('updateMovieList', () => {

        it('should update a movie list and return the updated list', async () => {
            const updatedList = {
                id: 1,
                name: 'Updated Favorites',
                description: 'Updated description',
                is_public: false
            }

            mocks.pool.query.mockResolvedValue({
                rows: [updatedList]
            })

            const result = await updateMovieList(
                1, 'Updated Favorites', 'Updated description', false
            )

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('UPDATE movie_lists'),
                ['Updated Favorites', 'Updated description', false, 1]
            )

            expect(result).toEqual(updatedList)
        })

        it('should return undefined when the movie list does not exist', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await updateMovieList(
                999, 'Updated Favorites', 'Updated description', false
            )

            expect(result).toBeUndefined()
        })
    })

    // Tests for deleteMovieList
    describe('deleteMovieList', () => {

        it('should delete a movie list and return the deleted list', async () => {
            const deletedList = {
                id: 1,
                user_id: 1,
                name: 'My Movies'
            }

            mocks.pool.query.mockResolvedValue({
                rows: [deletedList]
            })

            const result = await deleteMovieList(1)

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('DELETE FROM movie_lists'),
                [1]
            )

            expect(result).toEqual(deletedList)
        })

        it('should return undefined when the movie list does not exist', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await deleteMovieList(999)

            expect(result).toBeUndefined()
        })
    })
})
