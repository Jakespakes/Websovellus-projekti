import { beforeEach, describe, expect, it, vi } from 'vitest'
import request from 'supertest'
import express from 'express'

// Create an Express app and mount the router.
// Supertest sends HTTP requests to this app.
const app = express()
app.use(express.json())
app.use('/', router)

// Create mock functions before vi.mock is evaluated.
const mocks = vi.hoisted(() => {
    const handler = () => vi.fn((req, res) => {
        res.status(200).json({ success: true })
    })

    return {
        createGroup: handler(),
        getUserGroups: handler(),
        getOwnedGroups: handler(),
        updateGroup: handler(),
        deleteGroup: handler(),
        createJoinRequest: handler(),
        getJoinRequests: handler(),
        updateJoinRequest: handler(),
        getMembers: handler(),
        deleteMember: handler(),
        updateMemberRole: handler(),
        getGroup: handler(),
        getGroups: handler(),
        transferOwner: handler(),

        createGroupMovieList: handler(),
        getGroupMovieLists: handler(),
        updateList: handler(),
        deleteList: handler(),

        createMessage: handler(),
        getMessages: handler(),
        updateMessage: handler(),
        deleteMessage: handler(),

        findGroupReviews: handler(),

        requireAuth: vi.fn((req, res, next) => {
            req.user = { id: 1 }
            next()
        })
    }
})

// Mock the controller modules.
vi.mock('../../../api/controllers/GroupController.js', () => ({
    createGroup: mocks.createGroup,
    getUserGroups: mocks.getUserGroups,
    getOwnedGroups: mocks.getOwnedGroups,
    updateGroup: mocks.updateGroup,
    deleteGroup: mocks.deleteGroup,
    createJoinRequest: mocks.createJoinRequest,
    getJoinRequests: mocks.getJoinRequests,
    updateJoinRequest: mocks.updateJoinRequest,
    getMembers: mocks.getMembers,
    deleteMember: mocks.deleteMember,
    updateMemberRole: mocks.updateMemberRole,
    getGroup: mocks.getGroup,
    getGroups: mocks.getGroups,
    transferOwner: mocks.transferOwner
}))

vi.mock('../../../api/controllers/MovieListController.js', () => ({
    createGroupMovieList: mocks.createGroupMovieList,
    getGroupMovieLists: mocks.getGroupMovieLists,
    updateList: mocks.updateList,
    deleteList: mocks.deleteList
}))

vi.mock('../../../api/controllers/MessageController.js', () => ({
    createMessage: mocks.createMessage,
    getMessages: mocks.getMessages,
    updateMessage: mocks.updateMessage,
    deleteMessage: mocks.deleteMessage
}))

vi.mock('../../../api/controllers/ReviewController.js', () => ({
    findGroupReviews: mocks.findGroupReviews
}))

vi.mock('../../../api/middleware/requireAuth.js', () => ({
    default: mocks.requireAuth
}))

import router from '../../../api/routes/groupRouter.js'
import { getGroupsByUserId } from '../../../api/models/groupModel.js'

describe('GroupRouter', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    const routes = [
        // Group routes
        ['post', '/', mocks.createGroup],
        ['get', '/my-groups', mocks.getUserGroups],
        ['get', '/owned-groups', mocks.getOwnedGroups],
        ['patch', '/1', mocks.updateGroup],
        ['delete', '/1', mocks.deleteGroup],
        ['get', '/1', mocks.getGroup],
        ['get', '/', mocks.getGroups],

        // Join request routes
        ['post', '/1/join-request', mocks.createJoinRequest],
        ['get', '/1/join-requests', mocks.getJoinRequests],
        ['patch', '/1/join-requests/5', mocks.updateJoinRequest],

        // Member routes
        ['get', '/1/members', mocks.getMembers],
        ['delete', '/1/members/2', mocks.deleteMember],
        ['patch', '/1/members/2', mocks.updateMemberRole],

        // Ownership transfer
        ['patch', '/1/owner', mocks.transferOwner],

        // Movie list routes
        ['post', '/1/lists', mocks.createGroupMovieList],
        ['get', '/1/lists', mocks.getGroupMovieLists],
        ['patch', '/1/lists/5', mocks.updateList],
        ['delete', '/1/lists/5', mocks.deleteList],

        // Review routes
        ['get', '/1/reviews', mocks.findGroupReviews],

        // Message routes
        ['post', '/1/messages', mocks.createMessage],
        ['get', '/1/messages', mocks.getMessages],
        ['patch', '/1/messages/5', mocks.updateMessage],
        ['delete', '/1/messages/5', mocks.deleteMessage]
    ]

    it.each(routes)(
        'Routes %s %s to the correct controller',
        async (method, path, controller) => {
            // Create the HTTP request using the method and path.
            let req = request(app)[method](path)

            // POST and PATCH requests can contain a request body.
            if (method === 'post' || method === 'patch') {
                req = req.send({})
            }

            const response = await req

            expect(response.status).toBe(200)
            expect(response.body).toEqual({ success: true })

            // Verify that the correct controller was executed.
            expect(controller).toHaveBeenCalledTimes(1)
        }
    )
    
    it('Runs authentication middleware before the controller', async () => {
    await request(app)
        .get('/my-groups')

    expect(mocks.requireAuth).toHaveBeenCalled()
    expect(mocks.getUserGroups).toHaveBeenCalled()
        }
    )
})