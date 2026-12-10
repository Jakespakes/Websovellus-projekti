
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Create mock functions before vi.mock() is evaluated.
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
    getUserLists,
    getGroupLists,
    getListMovies,
    userCanEditList,
    createPersonalList,
    createGroupList,
    addMovie,
    editMovieList,
    removeMovieList,
    removeMovieFromList
} from '../../../api/services/movieListService.js'


// Reusable test data.
const personalList = {
    id: 1,
    user_id: 1,
    group_id: null,
    is_public: false,
    name: 'My Movies'
}

const groupList = {
    id: 2,
    user_id: null,
    group_id: 10,
    is_public: false,
    name: 'Group Movies'
}

const publicList = {
    id: 3,
    user_id: 2,
    group_id: null,
    is_public: true,
    name: 'Public Movies'
}

beforeEach(() => {
    vi.clearAllMocks()
})


// --------------------------------------------------
// userCanViewList
// --------------------------------------------------

describe('userCanViewList', () => {

    it('Allows anyone to view a public list', async () => {
        const result = await userCanViewList(publicList, 5)

        expect(result).toBe(true)
        expect(mocks.getGroupMember).not.toHaveBeenCalled()
    })

    it('Allows the owner to view their personal list', async () => {
        const result = await userCanViewList(personalList, 1)

        expect(result).toBe(true)
        expect(mocks.getGroupMember).not.toHaveBeenCalled()
    })

    it('Allows a group member to view a group list', async () => {
        mocks.getGroupMember.mockResolvedValue({ role: 'member' })

        const result = await userCanViewList(groupList, 5)

        expect(result).toBe(true)
        expect(mocks.getGroupMember).toHaveBeenCalledWith(10, 5)
    })

    it('Denies a non-member access to a private group list', async () => {
        mocks.getGroupMember.mockResolvedValue(null)

        const result = await userCanViewList(groupList, 5)

        expect(result).toBe(false)
    })

    it('Denies access when the user is neither the owner nor a group member', async () => {
        const result = await userCanViewList(personalList, 5)

        expect(result).toBe(false)
    })
})


// --------------------------------------------------
// getListByListId
// --------------------------------------------------

describe('getListByListId', () => {

    it('Returns a list when the user has permission to view it', async () => {
        mocks.getMovieListByListId.mockResolvedValue(publicList)

        const result = await getListByListId(3, 5)

        expect(result).toEqual(publicList)
        expect(mocks.getMovieListByListId).toHaveBeenCalledWith(3)
    })

    it('Throws a 404 error when the list does not exist', async () => {
        mocks.getMovieListByListId.mockResolvedValue(null)

        await expect(getListByListId(99, 1))
            .rejects.toMatchObject({
                message: 'Listaa ei löytynyt',
                status: 404
            })
    })

    it('Throws a 403 error when the user cannot view the list', async () => {
        mocks.getMovieListByListId.mockResolvedValue(personalList)

        await expect(getListByListId(1, 5))
            .rejects.toMatchObject({
                message: 'Ei käyttöoikeutta listan tarkasteluun',
                status: 403
            })
    })
})


// --------------------------------------------------
// getUserLists
// --------------------------------------------------

describe('getUserLists', () => {

    it('Returns both personal lists and group lists', async () => {
        const personalLists = [personalList]
        const groupLists = [groupList]

        mocks.getMovieListsByUserId.mockResolvedValue(personalLists)
        mocks.getMovieListsByMemberUserId.mockResolvedValue(groupLists)

        const result = await getUserLists(1)

        expect(result).toEqual({
            personalLists,
            groupLists
        })

        expect(mocks.getMovieListsByUserId).toHaveBeenCalledWith(1)
        expect(mocks.getMovieListsByMemberUserId).toHaveBeenCalledWith(1)
    })
})


// --------------------------------------------------
// getGroupLists
// --------------------------------------------------

describe('getGroupLists', () => {

    it('Returns all group lists when the user is a member', async () => {
        const lists = [groupList, publicList]

        mocks.getGroupMember.mockResolvedValue({ role: 'member' })
        mocks.getMovieListsByGroupId.mockResolvedValue(lists)

        const result = await getGroupLists(10, 5)

        expect(result).toEqual(lists)
        expect(mocks.getGroupMember).toHaveBeenCalledWith(10, 5)
        expect(mocks.getMovieListsByGroupId).toHaveBeenCalledWith(10)
    })

    it('Returns only public lists when the user is not a member', async () => {
        const privateGroupList = {
            ...groupList,
            is_public: false
        }

        const publicGroupList = {
            ...groupList,
            id: 3,
            is_public: true
        }

        mocks.getGroupMember.mockResolvedValue(null)
        mocks.getMovieListsByGroupId.mockResolvedValue([
            privateGroupList,
            publicGroupList
        ])

        const result = await getGroupLists(10, 5)

        expect(result).toEqual([publicGroupList])
    })
})


// --------------------------------------------------
// getListMovies
// --------------------------------------------------

describe('getListMovies', () => {

    it('Returns the movies when the user has permission to view the list', async () => {
        const movies = [
            { id: 1, movie_id: 100 },
            { id: 2, movie_id: 200 }
        ]

        mocks.getMovieListByListId.mockResolvedValue(publicList)
        mocks.getMovieListItems.mockResolvedValue(movies)

        const result = await getListMovies(3, 5)

        expect(result).toEqual(movies)
        expect(mocks.getMovieListItems).toHaveBeenCalledWith(3)
    })

    it('Throws a 404 error when the list does not exist', async () => {
        mocks.getMovieListByListId.mockResolvedValue(null)

        await expect(getListMovies(99, 1))
            .rejects.toMatchObject({
                message: 'Listaa ei löytynyt',
                status: 404
            })
    })

    it('Throws a 403 error when the user cannot view the list', async () => {
        mocks.getMovieListByListId.mockResolvedValue(personalList)

        await expect(getListMovies(1, 5))
            .rejects.toMatchObject({
                message: 'Ei käyttöoikeutta listan tarkasteluun',
                status: 403
            })

        expect(mocks.getMovieListItems).not.toHaveBeenCalled()
    })
})


// --------------------------------------------------
// userCanEditList
// --------------------------------------------------

describe('userCanEditList', () => {

    it('Allows the owner to edit their personal list', async () => {
        const result = await userCanEditList(personalList, 1)

        expect(result).toBe(true)
    })

    it('Allows a group member to edit a group list', async () => {
        mocks.getGroupMember.mockResolvedValue({ role: 'member' })

        const result = await userCanEditList(groupList, 5)

        expect(result).toBe(true)
        expect(mocks.getGroupMember).toHaveBeenCalledWith(10, 5)
    })

    it('Denies editing when the user is not the owner or a group member', async () => {
        mocks.getGroupMember.mockResolvedValue(null)

        const result = await userCanEditList(groupList, 5)

        expect(result).toBe(false)
    })

    it('Does not allow a non-owner to edit a public personal list', async () => {
        const result = await userCanEditList(publicList, 5)

        expect(result).toBe(false)
    })
})


// --------------------------------------------------
// createPersonalList
// --------------------------------------------------

describe('createPersonalList', () => {

    it('Creates a personal movie list', async () => {
        mocks.createMovieList.mockResolvedValue(personalList)

        const result = await createPersonalList(
            1,
            'My Movies',
            'My favourite movies',
            false
        )

        expect(result).toEqual(personalList)

        expect(mocks.createMovieList).toHaveBeenCalledWith(
            1,
            null,
            1,
            'My Movies',
            'My favourite movies',
            false
        )
    })
})


// --------------------------------------------------
// createGroupList
// --------------------------------------------------

describe('createGroupList', () => {

    it('Creates a group list when the user is a member', async () => {
        mocks.getGroupMember.mockResolvedValue({ role: 'member' })
        mocks.createMovieList.mockResolvedValue(groupList)

        const result = await createGroupList(
            10,
            5,
            'Group Movies',
            'Movies for our group',
            true
        )

        expect(result).toEqual(groupList)

        expect(mocks.createMovieList).toHaveBeenCalledWith(
            null,
            10,
            5,
            'Group Movies',
            'Movies for our group',
            true
        )
    })

    it('Throws a 403 error when the user is not a group member', async () => {
        mocks.getGroupMember.mockResolvedValue(null)

        await expect(createGroupList(10, 5, 'Group Movies', '', false))
            .rejects.toMatchObject({
                message: 'Et kuulu ryhmään',
                status: 403
            })

        expect(mocks.createMovieList).not.toHaveBeenCalled()
    })
})


// --------------------------------------------------
// addMovie
// --------------------------------------------------

describe('addMovie', () => {

    it('Adds a movie when the user has permission to edit the list', async () => {
        const item = { id: 1, list_id: 1, movie_id: 100 }

        mocks.getMovieListByListId.mockResolvedValue(personalList)
        mocks.addMovieToList.mockResolvedValue(item)

        const result = await addMovie(1, 100, 1)

        expect(result).toEqual(item)
        expect(mocks.addMovieToList).toHaveBeenCalledWith(1, 100, 1)
    })

    it('Throws a 404 error when the list does not exist', async () => {
        mocks.getMovieListByListId.mockResolvedValue(null)

        await expect(addMovie(99, 100, 1))
            .rejects.toMatchObject({
                message: 'Listaa ei löytynyt',
                status: 404
            })
    })

    it('Throws a 403 error when the user cannot edit the list', async () => {
        mocks.getMovieListByListId.mockResolvedValue(personalList)

        await expect(addMovie(1, 100, 5))
            .rejects.toMatchObject({
                message: 'Ei käyttöoikeutta',
                status: 403
            })

        expect(mocks.addMovieToList).not.toHaveBeenCalled()
    })
})


// --------------------------------------------------
// editMovieList
// --------------------------------------------------

describe('editMovieList', () => {

    it('Updates a list when the user has permission', async () => {
        const updatedList = {
            ...personalList,
            name: 'Updated Movies'
        }

        mocks.getMovieListByListId.mockResolvedValue(personalList)
        mocks.updateMovieList.mockResolvedValue(updatedList)

        const result = await editMovieList(
            1,
            1,
            'Updated Movies',
            'Updated description',
            true
        )

        expect(result).toEqual(updatedList)

        expect(mocks.updateMovieList).toHaveBeenCalledWith(
            1,
            'Updated Movies',
            'Updated description',
            true
        )
    })

    it('Throws a 404 error when the list does not exist', async () => {
        mocks.getMovieListByListId.mockResolvedValue(null)

        await expect(editMovieList(99, 1, 'Name', '', false))
            .rejects.toMatchObject({
                message: 'Listaa ei löytynyt',
                status: 404
            })
    })

    it('Throws a 403 error when the user cannot edit the list', async () => {
        mocks.getMovieListByListId.mockResolvedValue(personalList)

        await expect(editMovieList(1, 5, 'Name', '', false))
            .rejects.toMatchObject({
                message: 'Ei käyttöoikeutta',
                status: 403
            })

        expect(mocks.updateMovieList).not.toHaveBeenCalled()
    })
})


// --------------------------------------------------
// removeMovieList
// --------------------------------------------------

describe('removeMovieList', () => {

    it('Deletes a list when the user has permission', async () => {
        mocks.getMovieListByListId.mockResolvedValue(personalList)
        mocks.deleteMovieList.mockResolvedValue(personalList)

        const result = await removeMovieList(1, 1)

        expect(result).toEqual(personalList)
        expect(mocks.deleteMovieList).toHaveBeenCalledWith(1)
    })

    it('Throws a 404 error when the list does not exist', async () => {
        mocks.getMovieListByListId.mockResolvedValue(null)

        await expect(removeMovieList(99, 1))
            .rejects.toMatchObject({
                message: 'Listaa ei löytynyt',
                status: 404
            })
    })

    it('Throws a 403 error when the user cannot delete the list', async () => {
        mocks.getMovieListByListId.mockResolvedValue(personalList)

        await expect(removeMovieList(1, 5))
            .rejects.toMatchObject({
                message: 'Ei käyttöoikeutta',
                status: 403
            })

        expect(mocks.deleteMovieList).not.toHaveBeenCalled()
    })
})


// --------------------------------------------------
// removeMovieFromList
// --------------------------------------------------

describe('removeMovieFromList', () => {

    it('Removes a movie when the user has permission to edit the list', async () => {
        const deletedItem = { id: 1, list_id: 1, movie_id: 100 }

        mocks.getMovieListByListId.mockResolvedValue(personalList)
        mocks.deleteMovieFromList.mockResolvedValue(deletedItem)

        const result = await removeMovieFromList(1, 100, 1)

        expect(result).toEqual(deletedItem)
        expect(mocks.deleteMovieFromList).toHaveBeenCalledWith(1, 100)
    })

    it('Throws a 404 error when the list does not exist', async () => {
        mocks.getMovieListByListId.mockResolvedValue(null)

        await expect(removeMovieFromList(99, 100, 1))
            .rejects.toMatchObject({
                message: 'Listaa ei löytynyt',
                status: 404
            })
    })

    it('Throws a 403 error when the user cannot edit the list', async () => {
        mocks.getMovieListByListId.mockResolvedValue(personalList)

        await expect(removeMovieFromList(1, 100, 5))
            .rejects.toMatchObject({
                message: 'Ei käyttöoikeutta',
                status: 403
            })

        expect(mocks.deleteMovieFromList).not.toHaveBeenCalled()
    })
})
