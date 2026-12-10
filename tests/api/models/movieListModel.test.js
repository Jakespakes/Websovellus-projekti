
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Create mock functions before vi.mock is evaluated.
const mocks = vi.hoisted(() => {
    const clientQuery = vi.fn()
    const release = vi.fn()

    return {
        query: vi.fn(),
        clientQuery,
        release,
        connect: vi.fn().mockResolvedValue({
            query: clientQuery,
            release
        })
    }
})

// Replace the database connection with our mock.
vi.mock('../../../api/models/db.js', () => ({
    pool: {
        query: mocks.query,
        connect: mocks.connect
    }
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

describe('movieListModel', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('createMovieList', () => {
        it('creates a movie list and returns it', async () => {
            const movieList = { id: 1, name: 'Test List' }
            mocks.query.mockResolvedValue({ rows: [movieList] })

            const result = await createMovieList(1, 2, 1, 'Test List', 'Description', true)

            expect(result).toEqual(movieList)
            expect(mocks.query).toHaveBeenCalledWith(
                expect.stringContaining('INSERT INTO movie_lists'),
                [1, 2, 1, 'Test List', 'Description', true]
            )
        })

        it('throws an error when the database query fails', async () => {
            const error = new Error('Database error')
            mocks.query.mockRejectedValue(error)

            await expect(
                createMovieList(1, 2, 1, 'Test List', 'Description', true)
            ).rejects.toThrow('Database error')
        })
    })

    describe('getMovieListByListId', () => {
        it('returns a movie list by its ID', async () => {
            const movieList = { id: 1, name: 'Test List' }
            mocks.query.mockResolvedValue({ rows: [movieList] })

            const result = await getMovieListByListId(1)

            expect(result).toEqual(movieList)
            expect(mocks.query).toHaveBeenCalledWith(
                expect.stringContaining('WHERE id = $1'),
                [1]
            )
        })

        it('throws an error when the database query fails', async () => {
            mocks.query.mockRejectedValue(new Error('Database error'))

            await expect(getMovieListByListId(1))
                .rejects.toThrow('Database error')
        })
    })

    describe('getMovieListsByUserId', () => {
        it('returns movie lists belonging to a user', async () => {
            const movieLists = [
                { id: 1, name: 'List 1' },
                { id: 2, name: 'List 2' }
            ]
            mocks.query.mockResolvedValue({ rows: movieLists })

            const result = await getMovieListsByUserId(1)

            expect(result).toEqual(movieLists)
            expect(mocks.query).toHaveBeenCalledWith(
                expect.stringContaining('WHERE user_id = $1'),
                [1]
            )
        })

        it('throws an error when the database query fails', async () => {
            mocks.query.mockRejectedValue(new Error('Database error'))

            await expect(getMovieListsByUserId(1))
                .rejects.toThrow('Database error')
        })
    })

    describe('getMovieListsByMemberUserId', () => {
        it('returns movie lists belonging to groups the user is a member of', async () => {
            const movieLists = [
                { id: 1, name: 'Group List 1' },
                { id: 2, name: 'Group List 2' }
            ]
            mocks.query.mockResolvedValue({ rows: movieLists })

            const result = await getMovieListsByMemberUserId(1)

            expect(result).toEqual(movieLists)
            expect(mocks.query).toHaveBeenCalledWith(
                expect.stringContaining('JOIN group_members'),
                [1]
            )
        })

        it('throws an error when the database query fails', async () => {
            mocks.query.mockRejectedValue(new Error('Database error'))

            await expect(getMovieListsByMemberUserId(1))
                .rejects.toThrow('Database error')
        })
    })

    describe('getMovieListsByGroupId', () => {
        it('returns movie lists belonging to a group', async () => {
            const movieLists = [
                { id: 1, name: 'Group List 1' },
                { id: 2, name: 'Group List 2' }
            ]
            mocks.query.mockResolvedValue({ rows: movieLists })

            const result = await getMovieListsByGroupId(2)

            expect(result).toEqual(movieLists)
            expect(mocks.query).toHaveBeenCalledWith(
                expect.stringContaining('WHERE group_id = $1'),
                [2]
            )
        })

        it('throws an error when the database query fails', async () => {
            mocks.query.mockRejectedValue(new Error('Database error'))

            await expect(getMovieListsByGroupId(2))
                .rejects.toThrow('Database error')
        })
    })

    describe('getMovieListItems', () => {
        it('returns the movies in a movie list', async () => {
            const items = [
                { id: 1, movie_id: 10, username: 'User1' },
                { id: 2, movie_id: 20, username: 'User2' }
            ]
            mocks.query.mockResolvedValue({ rows: items })

            const result = await getMovieListItems(1)

            expect(result).toEqual(items)
            expect(mocks.query).toHaveBeenCalledWith(
                expect.stringContaining('WHERE mli.list_id = $1'),
                [1]
            )
        })

        it('throws an error when the database query fails', async () => {
            mocks.query.mockRejectedValue(new Error('Database error'))

            await expect(getMovieListItems(1))
                .rejects.toThrow('Database error')
        })
    })

    describe('addMovieToList', () => {
        it('adds a movie to a list and returns the added item', async () => {
            const item = { id: 1, list_id: 2, movie_id: 10, added_by: 1 }

    // Mock the transaction queries in their execution order.
            mocks.clientQuery
                .mockResolvedValueOnce({}) // BEGIN
                .mockResolvedValueOnce({ rows: [item] }) // INSERT
                .mockResolvedValueOnce({}) // COMMIT

            const result = await addMovieToList(2, 10, 1)

            expect(result).toEqual(item)

            expect(mocks.connect).toHaveBeenCalled()

            expect(mocks.clientQuery).toHaveBeenNthCalledWith(1, 'BEGIN')
            expect(mocks.clientQuery).toHaveBeenNthCalledWith(
                2,
                expect.stringContaining('INSERT INTO movie_list_items'),
                [2, 10, 1]
            )
            expect(mocks.clientQuery).toHaveBeenNthCalledWith(3, 'COMMIT')

            expect(mocks.release).toHaveBeenCalled()
        })

        it('throws an error when the database query fails', async () => {
            mocks.clientQuery
                .mockResolvedValueOnce({}) // BEGIN
            .mockRejectedValueOnce(new Error('Database error')) // INSERT
            .mockResolvedValueOnce({}) // ROLLBACK

        await expect(addMovieToList(2, 10, 1))
            .rejects.toThrow('Database error')

        expect(mocks.clientQuery).toHaveBeenNthCalledWith(1, 'BEGIN')
        expect(mocks.clientQuery).toHaveBeenNthCalledWith(3, 'ROLLBACK')

        expect(mocks.release).toHaveBeenCalled()
        })
    })

    describe('deleteMovieFromList', () => {
        it('deletes a movie from a list and returns the deleted item', async () => {
            const item = { id: 1, list_id: 2, movie_id: 10 }
            mocks.query.mockResolvedValue({ rows: [item] })

            const result = await deleteMovieFromList(2, 10)

            expect(result).toEqual(item)
            expect(mocks.query).toHaveBeenCalledWith(
                expect.stringContaining('DELETE FROM movie_list_items'),
                [2, 10]
            )
        })

        it('throws an error when the database query fails', async () => {
            mocks.query.mockRejectedValue(new Error('Database error'))

            await expect(deleteMovieFromList(2, 10))
                .rejects.toThrow('Database error')
        })
    })

    describe('updateMovieList', () => {
        it('updates a movie list and returns the updated list', async () => {
            const updatedList = {
                id: 1,
                name: 'Updated List',
                description: 'Updated description',
                is_public: false
            }
            mocks.query.mockResolvedValue({ rows: [updatedList] })

            const result = await updateMovieList(
                1,
                'Updated List',
                'Updated description',
                false
            )

            expect(result).toEqual(updatedList)
            expect(mocks.query).toHaveBeenCalledWith(
                expect.stringContaining('UPDATE movie_lists'),
                ['Updated List', 'Updated description', false, 1]
            )
        })

        it('throws an error when the database query fails', async () => {
            mocks.query.mockRejectedValue(new Error('Database error'))

            await expect(
                updateMovieList(1, 'Updated List', 'Description', false)
            ).rejects.toThrow('Database error')
        })
    })

    describe('deleteMovieList', () => {
        it('deletes a movie list and returns the deleted list', async () => {
            const movieList = { id: 1, name: 'Test List' }
            mocks.query.mockResolvedValue({ rows: [movieList] })

            const result = await deleteMovieList(1)

            expect(result).toEqual(movieList)
            expect(mocks.query).toHaveBeenCalledWith(
                expect.stringContaining('DELETE FROM movie_lists'),
                [1]
            )
        })

        it('throws an error when the database query fails', async () => {
            mocks.query.mockRejectedValue(new Error('Database error'))

            await expect(deleteMovieList(1))
                .rejects.toThrow('Database error')
        })
    })
})
