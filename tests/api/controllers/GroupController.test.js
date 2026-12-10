
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Create mock functions before vi.mock is evaluated.
const mocks = vi.hoisted(() => ({
    createNewGroup: vi.fn(),
    getUserGroupsByUserId: vi.fn(),
    getUsersOwnedGroups: vi.fn(),
    editGroup: vi.fn(),
    deleteOwnedGroup: vi.fn(),
    sendJoinRequest: vi.fn(),
    getGroupJoinRequests: vi.fn(),
    handleJoinRequest: vi.fn(),
    getGroupMembers: vi.fn(),
    removeGroupMember: vi.fn(),
    changeMemberRole: vi.fn(),
    getGroupById: vi.fn(),
    transferGroupOwnership: vi.fn()
}))

// Mock the group service.
vi.mock('../../../api/services/groupService.js', () => ({
    createNewGroup: mocks.createNewGroup,
    getUserGroupsByUserId: mocks.getUserGroupsByUserId,
    getUsersOwnedGroups: mocks.getUsersOwnedGroups,
    editGroup: mocks.editGroup,
    deleteOwnedGroup: mocks.deleteOwnedGroup,
    sendJoinRequest: mocks.sendJoinRequest,
    getGroupJoinRequests: mocks.getGroupJoinRequests,
    handleJoinRequest: mocks.handleJoinRequest,
    getGroupMembers: mocks.getGroupMembers,
    removeGroupMember: mocks.removeGroupMember,
    changeMemberRole: mocks.changeMemberRole,
    getGroupById: mocks.getGroupById,
    transferGroupOwnership: mocks.transferGroupOwnership
}))

import {
    createGroup,
    getUserGroups,
    getOwnedGroups,
    updateGroup,
    deleteGroup,
    createJoinRequest,
    getJoinRequests,
    updateJoinRequest,
    getMembers,
    deleteMember,
    updateMemberRole,
    getGroup,
    transferOwner
} from '../../../api/controllers/GroupController.js'

// Helper to create mock Express request, response and next objects.
function createMocks() {
    const req = {
        body: {
            name: 'Test Group',
            description: 'A group for testing',
            status: 'approved',
            role: 'admin',
            newOwnerId: 2
        },
        params: {
            id: '1',
            requestId: '10',
            userId: '2'
        },
        user: {
            id: 1
        }
    }

    const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis()
    }

    const next = vi.fn()

    return { req, res, next }
}

describe('GroupController', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('createGroup', () => {
        it('creates a group and returns status 201', async () => {
            const { req, res, next } = createMocks()
            const group = { id: 1, name: 'Test Group' }

            mocks.createNewGroup.mockResolvedValue(group)

            await createGroup(req, res, next)

            expect(mocks.createNewGroup).toHaveBeenCalledWith(
                'Test Group',
                'A group for testing',
                1
            )
            expect(res.status).toHaveBeenCalledWith(201)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ryhmä luonti onnistui',
                group
            })
        })

        it('returns the error status when the service throws an error with a status', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Nimi on jo käytössä')
            error.status = 409

            mocks.createNewGroup.mockRejectedValue(error)

            await createGroup(req, res, next)

            expect(res.status).toHaveBeenCalledWith(409)
            expect(res.json).toHaveBeenCalledWith({
                error: 'Nimi on jo käytössä'
            })
            expect(next).not.toHaveBeenCalled()
        })
    })

    describe('getUserGroups', () => {
        it('returns the groups belonging to the user', async () => {
            const { req, res, next } = createMocks()
            const groups = [{ id: 1, name: 'Group 1' }]

            mocks.getUserGroupsByUserId.mockResolvedValue(groups)

            await getUserGroups(req, res, next)

            expect(mocks.getUserGroupsByUserId).toHaveBeenCalledWith(1)
            expect(res.json).toHaveBeenCalledWith(groups)
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Service error')

            mocks.getUserGroupsByUserId.mockRejectedValue(error)

            await getUserGroups(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    describe('getOwnedGroups', () => {
        it('returns the groups owned by the user', async () => {
            const { req, res, next } = createMocks()
            const groups = [{ id: 1, name: 'Owned Group' }]

            mocks.getUsersOwnedGroups.mockResolvedValue(groups)

            await getOwnedGroups(req, res, next)

            expect(mocks.getUsersOwnedGroups).toHaveBeenCalledWith(1)
            expect(res.json).toHaveBeenCalledWith(groups)
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Service error')

            mocks.getUsersOwnedGroups.mockRejectedValue(error)

            await getOwnedGroups(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    describe('updateGroup', () => {
        it('updates a group and returns the updated group', async () => {
            const { req, res, next } = createMocks()
            const group = { id: 1, name: 'Updated Group' }

            mocks.editGroup.mockResolvedValue(group)

            await updateGroup(req, res, next)

            expect(mocks.editGroup).toHaveBeenCalledWith(
                '1',
                1,
                'Test Group',
                'A group for testing'
            )
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ryhmä päivitetty onnistuneesti',
                group
            })
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Service error')

            mocks.editGroup.mockRejectedValue(error)

            await updateGroup(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    describe('deleteGroup', () => {
        it('deletes a group and returns a success message', async () => {
            const { req, res, next } = createMocks()

            mocks.deleteOwnedGroup.mockResolvedValue()

            await deleteGroup(req, res, next)

            expect(mocks.deleteOwnedGroup).toHaveBeenCalledWith('1', 1)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ryhmän poisto onnistui'
            })
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Service error')

            mocks.deleteOwnedGroup.mockRejectedValue(error)

            await deleteGroup(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    describe('createJoinRequest', () => {
        it('creates a join request and returns status 201', async () => {
            const { req, res, next } = createMocks()

            mocks.sendJoinRequest.mockResolvedValue({ id: 10 })

            await createJoinRequest(req, res, next)

            expect(mocks.sendJoinRequest).toHaveBeenCalledWith('1', 1)
            expect(res.status).toHaveBeenCalledWith(201)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Liittymispyyntö lähetetty'
            })
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Service error')

            mocks.sendJoinRequest.mockRejectedValue(error)

            await createJoinRequest(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    describe('getJoinRequests', () => {
        it('returns the join requests for a group', async () => {
            const { req, res, next } = createMocks()
            const requests = [{ id: 10, status: 'pending' }]

            mocks.getGroupJoinRequests.mockResolvedValue(requests)

            await getJoinRequests(req, res, next)

            expect(mocks.getGroupJoinRequests).toHaveBeenCalledWith('1', 1)
            expect(res.json).toHaveBeenCalledWith(requests)
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Service error')

            mocks.getGroupJoinRequests.mockRejectedValue(error)

            await getJoinRequests(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    describe('updateJoinRequest', () => {
        it('updates a join request and returns status 201', async () => {
            const { req, res, next } = createMocks()
            const updatedRequest = { id: 10, status: 'approved' }

            mocks.handleJoinRequest.mockResolvedValue(updatedRequest)

            await updateJoinRequest(req, res, next)

            expect(mocks.handleJoinRequest).toHaveBeenCalledWith(
                '1',
                '10',
                1,
                'approved'
            )
            expect(res.status).toHaveBeenCalledWith(201)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Liittymispyyntö käsitelty',
                request: updatedRequest
            })
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Service error')

            mocks.handleJoinRequest.mockRejectedValue(error)

            await updateJoinRequest(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    describe('getMembers', () => {
        it('returns the members of a group', async () => {
            const { req, res, next } = createMocks()
            const members = [{ id: 1, role: 'admin' }]

            mocks.getGroupMembers.mockResolvedValue(members)

            await getMembers(req, res, next)

            expect(mocks.getGroupMembers).toHaveBeenCalledWith('1')
            expect(res.json).toHaveBeenCalledWith(members)
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Service error')

            mocks.getGroupMembers.mockRejectedValue(error)

            await getMembers(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    describe('deleteMember', () => {
        it('deletes a group member and returns a success message', async () => {
            const { req, res, next } = createMocks()

            mocks.removeGroupMember.mockResolvedValue()

            await deleteMember(req, res, next)

            expect(mocks.removeGroupMember).toHaveBeenCalledWith('1', '2', 1)
            expect(res.status).toHaveBeenCalledWith(200)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Jäsen poistettu'
            })
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Service error')

            mocks.removeGroupMember.mockRejectedValue(error)

            await deleteMember(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    describe('updateMemberRole', () => {
        it('updates a member role and returns the updated member', async () => {
            const { req, res, next } = createMocks()
            const member = { id: 2, role: 'admin' }

            mocks.changeMemberRole.mockResolvedValue(member)

            await updateMemberRole(req, res, next)

            expect(mocks.changeMemberRole).toHaveBeenCalledWith(
                '1',
                '2',
                'admin',
                1
            )
            expect(res.json).toHaveBeenCalledWith({
                message: 'Rooli päivitetty',
                member
            })
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Service error')

            mocks.changeMemberRole.mockRejectedValue(error)

            await updateMemberRole(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    describe('getGroup', () => {
        it('returns a group by its ID', async () => {
            const { req, res, next } = createMocks()
            const group = { id: 1, name: 'Test Group' }

            mocks.getGroupById.mockResolvedValue(group)

            await getGroup(req, res, next)

            expect(mocks.getGroupById).toHaveBeenCalledWith('1')
            expect(res.json).toHaveBeenCalledWith(group)
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Service error')

            mocks.getGroupById.mockRejectedValue(error)

            await getGroup(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    describe('transferOwner', () => {
        it('transfers group ownership and returns a success message', async () => {
            const { req, res, next } = createMocks()

            mocks.transferGroupOwnership.mockResolvedValue()

            await transferOwner(req, res, next)

            expect(mocks.transferGroupOwnership).toHaveBeenCalledWith(
                '1',
                1,
                2
            )
            expect(res.json).toHaveBeenCalledWith({
                message: 'Omistajuus siirretty'
            })
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Service error')

            mocks.transferGroupOwnership.mockRejectedValue(error)

            await transferOwner(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })
})
