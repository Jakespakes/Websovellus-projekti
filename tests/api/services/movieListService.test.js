
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Create mock functions before vi.mock is evaluated.
const mocks = vi.hoisted(() => ({
    createMovieList: vi.fn(),
    getMovieListByListId: vi.fn(),
    getMovieListsByUserId: vi.fn(),
    getMovieListsByMemberUserId: vi.fn(),
    getMovieListsByGroupId: vi.fn(),
    getMovieListItems: vi.fn(),
    addMovieToList: vi.fn(),
    deleteMovieFromList: vi.fn(),
    updateMovieList: vi.fn(),
    deleteMovieList: vi.fn(),
    getGroupMember: vi.fn()
}))

// Mock the movie list model.
vi.mock('../../../api/models/movieListModel.js', () => ({
    createMovieList: mocks.createMovieList,
    getMovieListByListId: mocks.getMovieListByListId,
    getMovieListsByUserId: mocks.getMovieListsByUserId,
    getMovieListsByMemberUserId: mocks.getMovieListsByMemberUserId,
    getMovieListsByGroupId: mocks.getMovieListsByGroupId,
    getMovieListItems: mocks.getMovieListItems,
    addMovieToList: mocks.addMovieToList,
    deleteMovieFromList: mocks.deleteMovieFromList,
    updateMovieList: mocks.updateMovieList,
    deleteMovieList: mocks.deleteMovieList
}))

// Mock the group model.
vi.mock('../../../api/models/groupModel.js', () => ({
    getGroupMember: mocks.getGroupMember
}))

import {
    userCanViewList,
    getListByListId,
    getPublicListById,
    getUserLists,
    getGroupLists,
    getListMovies,
    getPublicListWithMovies,
    userCanEditList,
    createPersonalList,
    createGroupList,
    addMovie,
    editMovieList,
    removeMovieList,
    removeMovieFromList
} from '../../../api/services/movieListService.js'

describe('movieListService', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('userCanViewList', () => {
        it('allows anyone to view a public list', async () => {
            const list = { is_public: true }

            const result = await userCanViewList(list, 1)

            expect(result).toBe(true)
            expect(mocks.getGroupMember).not.toHaveBeenCalled()
        })

        it('allows the owner to view their private personal list', async () => {
            const list = { is_public: false, user_id: 1 }

            const result = await userCanViewList(list, 1)

            expect(result).toBe(true)
        })

        it('allows a group member to view a private group list', async () => {
            const list = { is_public: false, group_id: 5 }
            mocks.getGroupMember.mockResolvedValue({ role: 'member' })

            const result = await userCanViewList(list, 1)

            expect(result).toBe(true)
            expect(mocks.getGroupMember).toHaveBeenCalledWith(5, 1)
        })

        it('denies access when the user has no permission', async () => {
            const list = { is_public: false, group_id: 5 }
            mocks.getGroupMember.mockResolvedValue(null)

            const result = await userCanViewList(list, 1)

            expect(result).toBe(false)
        })
    })

    describe('getListByListId', () => {
        it('returns a list when the user has permission', async () => {
            const list = { id: 1, user_id: 1, is_public: false }
            mocks.getMovieListByListId.mockResolvedValue(list)

            const result = await getListByListId(1, 1)

            expect(result).toEqual(list)
        })

        it('throws a 404 error when the list does not exist', async () => {
            mocks.getMovieListByListId.mockResolvedValue(null)

            await expect(getListByListId(1, 1))
                .rejects.toMatchObject({ status: 404 })
        })

        it('throws a 403 error when the user cannot view the list', async () => {
            mocks.getMovieListByListId.mockResolvedValue({
                id: 1,
                is_public: false,
                group_id: 5
            })
            mocks.getGroupMember.mockResolvedValue(null)

            await expect(getListByListId(1, 1))
                .rejects.toMatchObject({ status: 403 })
        })
    })

    describe('getPublicListById', () => {
        it('returns a public list', async () => {
            const list = { id: 1, is_public: true }
            mocks.getMovieListByListId.mockResolvedValue(list)

            const result = await getPublicListById(1)

            expect(result).toEqual(list)
        })

        it('throws a 404 error when the list does not exist', async () => {
            mocks.getMovieListByListId.mockResolvedValue(null)

            await expect(getPublicListById(1))
                .rejects.toMatchObject({ status: 404 })
        })

        it('throws a 403 error when the list is private', async () => {
            mocks.getMovieListByListId.mockResolvedValue({
                id: 1,
                is_public: false
            })

            await expect(getPublicListById(1))
                .rejects.toMatchObject({ status: 403 })
        })
    })

    describe('getUserLists', () => {
        it('returns personal and group lists for a user', async () => {
            const personalLists = [{ id: 1, name: 'Personal List' }]
            const groupLists = [{ id: 2, name: 'Group List' }]

            mocks.getMovieListsByUserId.mockResolvedValue(personalLists)
            mocks.getMovieListsByMemberUserId.mockResolvedValue(groupLists)

            const result = await getUserLists(1)

            expect(result).toEqual({ personalLists, groupLists })
            expect(mocks.getMovieListsByUserId).toHaveBeenCalledWith(1)
            expect(mocks.getMovieListsByMemberUserId).toHaveBeenCalledWith(1)
        })
    })

    describe('getGroupLists', () => {
        it('returns all group lists when the user is a member', async () => {
            const lists = [
                { id: 1, is_public: true },
                { id: 2, is_public: false }
            ]
            mocks.getGroupMember.mockResolvedValue({ role: 'member' })
            mocks.getMovieListsByGroupId.mockResolvedValue(lists)

            const result = await getGroupLists(5, 1)

            expect(result).toEqual(lists)
        })

        it('returns only public lists when the user is not a member', async () => {
            const lists = [
                { id: 1, is_public: true },
                { id: 2, is_public: false }
            ]
            mocks.getGroupMember.mockResolvedValue(null)
            mocks.getMovieListsByGroupId.mockResolvedValue(lists)

            const result = await getGroupLists(5, 1)

            expect(result).toEqual([{ id: 1, is_public: true }])
        })
    })

    describe('getListMovies', () => {
        it('returns movies when the user has permission to view the list', async () => {
            const list = { id: 1, user_id: 1, is_public: false }
            const movies = [{ id: 10, movie_id: 100 }]

            mocks.getMovieListByListId.mockResolvedValue(list)
            mocks.getMovieListItems.mockResolvedValue(movies)

            const result = await getListMovies(1, 1)

            expect(result).toEqual(movies)
            expect(mocks.getMovieListItems).toHaveBeenCalledWith(1)
        })

        it('throws a 404 error when the list does not exist', async () => {
            mocks.getMovieListByListId.mockResolvedValue(null)

            await expect(getListMovies(1, 1))
                .rejects.toMatchObject({ status: 404 })
        })

        it('throws a 403 error when the user cannot view the list', async () => {
            mocks.getMovieListByListId.mockResolvedValue({
                id: 1,
                is_public: false,
                group_id: 5
            })
            mocks.getGroupMember.mockResolvedValue(null)

            await expect(getListMovies(1, 1))
                .rejects.toMatchObject({ status: 403 })
        })
    })

    describe('getPublicListWithMovies', () => {
        it('returns a public list together with its movies', async () => {
            const list = { id: 1, is_public: true }
            const movies = [{ id: 10, movie_id: 100 }]

            mocks.getMovieListByListId.mockResolvedValue(list)
            mocks.getMovieListItems.mockResolvedValue(movies)

            const result = await getPublicListWithMovies(1)

            expect(result).toEqual({ list, movies })
        })

        it('throws a 404 error when the list does not exist', async () => {
            mocks.getMovieListByListId.mockResolvedValue(null)

            await expect(getPublicListWithMovies(1))
                .rejects.toMatchObject({ status: 404 })
        })

        it('throws a 403 error when the list is private', async () => {
            mocks.getMovieListByListId.mockResolvedValue({
                id: 1,
                is_public: false
            })

            await expect(getPublicListWithMovies(1))
                .rejects.toMatchObject({ status: 403 })
        })
    })

    describe('userCanEditList', () => {
        it('allows the owner to edit their personal list', async () => {
            const list = { user_id: 1 }

            const result = await userCanEditList(list, 1)

            expect(result).toBe(true)
        })

        it('allows a group member to edit a group list', async () => {
            const list = { group_id: 5 }
            mocks.getGroupMember.mockResolvedValue({ role: 'member' })

            const result = await userCanEditList(list, 1)

            expect(result).toBe(true)
            expect(mocks.getGroupMember).toHaveBeenCalledWith(5, 1)
        })

        it('denies editing when the user is not the owner or a group member', async () => {
            const list = { group_id: 5 }
            mocks.getGroupMember.mockResolvedValue(null)

            const result = await userCanEditList(list, 1)

            expect(result).toBe(false)
        })
    })

    describe('createPersonalList', () => {
        it('creates a personal list with no group ID', async () => {
            const list = { id: 1, user_id: 1, name: 'Personal List' }
            mocks.createMovieList.mockResolvedValue(list)

            const result = await createPersonalList(1, 'Personal List', 'Description', true)

            expect(result).toEqual(list)
            expect(mocks.createMovieList).toHaveBeenCalledWith(
                1, null, 1, 'Personal List', 'Description', true
            )
        })
    })

    describe('createGroupList', () => {
        it('creates a group list when the user is a member', async () => {
            const list = { id: 1, group_id: 5, name: 'Group List' }
            mocks.getGroupMember.mockResolvedValue({ role: 'member' })
            mocks.createMovieList.mockResolvedValue(list)

            const result = await createGroupList(5, 1, 'Group List', 'Description', true)

            expect(result).toEqual(list)
            expect(mocks.createMovieList).toHaveBeenCalledWith(
                null, 5, 1, 'Group List', 'Description', true
            )
        })

        it('throws a 403 error when the user is not a group member', async () => {
            mocks.getGroupMember.mockResolvedValue(null)

            await expect(createGroupList(5, 1, 'Group List', 'Description', true))
                .rejects.toMatchObject({ status: 403 })

            expect(mocks.createMovieList).not.toHaveBeenCalled()
        })
    })

    describe('addMovie', () => {
        it('adds a movie when the user can edit the list', async () => {
            const list = { id: 1, user_id: 1 }
            const movie = { id: 10, movie_id: 100 }

            mocks.getMovieListByListId.mockResolvedValue(list)
            mocks.addMovieToList.mockResolvedValue(movie)

            const result = await addMovie(1, 100, 1)

            expect(result).toEqual(movie)
            expect(mocks.addMovieToList).toHaveBeenCalledWith(1, 100, 1)
        })

        it('throws a 404 error when the list does not exist', async () => {
            mocks.getMovieListByListId.mockResolvedValue(null)

            await expect(addMovie(1, 100, 1))
                .rejects.toMatchObject({ status: 404 })
        })

        it('throws a 403 error when the user cannot edit the list', async () => {
            mocks.getMovieListByListId.mockResolvedValue({
                id: 1,
                group_id: 5
            })
            mocks.getGroupMember.mockResolvedValue(null)

            await expect(addMovie(1, 100, 1))
                .rejects.toMatchObject({ status: 403 })
        })
    })

    describe('editMovieList', () => {
        it('updates a list when the user has permission', async () => {
            const list = { id: 1, user_id: 1 }
            const updatedList = { id: 1, name: 'Updated List' }

            mocks.getMovieListByListId.mockResolvedValue(list)
            mocks.updateMovieList.mockResolvedValue(updatedList)

            const result = await editMovieList(1, 1, 'Updated List', 'Description', false)

            expect(result).toEqual(updatedList)
            expect(mocks.updateMovieList).toHaveBeenCalledWith(
                1, 'Updated List', 'Description', false
            )
        })

        it('throws a 403 error when the user cannot edit the list', async () => {
            mocks.getMovieListByListId.mockResolvedValue({
                id: 1,
                group_id: 5
            })
            mocks.getGroupMember.mockResolvedValue(null)

            await expect(editMovieList(1, 1, 'Updated List', 'Description', false))
                .rejects.toMatchObject({ status: 403 })

            expect(mocks.updateMovieList).not.toHaveBeenCalled()
        })
    })

    describe('removeMovieList', () => {
        it('deletes a list when the user has permission', async () => {
            const list = { id: 1, user_id: 1 }
            mocks.getMovieListByListId.mockResolvedValue(list)
            mocks.deleteMovieList.mockResolvedValue(list)

            const result = await removeMovieList(1, 1)

            expect(result).toEqual(list)
            expect(mocks.deleteMovieList).toHaveBeenCalledWith(1)
        })

        it('throws a 403 error when the user cannot delete the list', async () => {
            mocks.getMovieListByListId.mockResolvedValue({
                id: 1,
                group_id: 5
            })
            mocks.getGroupMember.mockResolvedValue(null)

            await expect(removeMovieList(1, 1))
                .rejects.toMatchObject({ status: 403 })

            expect(mocks.deleteMovieList).not.toHaveBeenCalled()
        })
    })

    describe('removeMovieFromList', () => {
        it('removes a movie when the user has permission', async () => {
            const list = { id: 1, user_id: 1 }
            const movie = { id: 10, movie_id: 100 }

            mocks.getMovieListByListId.mockResolvedValue(list)
            mocks.deleteMovieFromList.mockResolvedValue(movie)

            const result = await removeMovieFromList(1, 100, 1)

            expect(result).toEqual(movie)
            expect(mocks.deleteMovieFromList).toHaveBeenCalledWith(1, 100)
        })
    })
})
