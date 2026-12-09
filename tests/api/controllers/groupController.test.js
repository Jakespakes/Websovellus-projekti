import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../api/services/groupService.js', () => ({
    createNewGroup: vi.fn(),
    getUserGroupsByUserId: vi.fn(),
    getUsersOwnedGroups: vi.fn(),
    editGroup: vi.fn(),
    deleteOwnedGroup: vi.fn(),
    sendJoinRequest: vi.fn(),
    getGroupJoinRequests: vi.fn(),
    getGroupJoinRequests: vi.fn(),
    handleJoinRequest: vi.fn(),
    getGroupMembers: vi.fn(),
    removeGroupMember: vi.fn(),
    changeMemberRole: vi.fn(),
    getGroupById: vi.fn(),
    transferGroupOwnership: vi.fn()
}))

import {
    createNewGroup,
    getUserGroupsByUserId,
    getUsersOwnedGroups,
    editGroup,
    deleteOwnedGroup,
    sendJoinRequest,
    getGroupJoinRequests,
    handleJoinRequest,
    getGroupMembers,
    removeGroupMember,
    changeMemberRole,
    getGroupById,
    transferGroupOwnership
} from '../../../api/services/groupService.js'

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

describe('GroupController - createGroup', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })
    it('should create a group and return status 201', async () => {
        const req = {
            body: {
                name:'Test Group',
                description: 'A group for testing'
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

        const group = {
            id: 1,
            name: 'Test Group',
            description: 'A group for testing'
        }

        createNewGroup.mockResolvedValue(group)

        await createGroup(req, res, next)
        
        expect(createNewGroup).toHaveBeenCalledWith(
            'Test Group',
            'A group for testing',
            1
        )

        expect(res.status).toHaveBeenCalledWith(201)

        expect(res.json).toHaveBeenCalledWith({
            message: 'Ryhmän luonti onnistui',
            group
        })
        expect(next).not.toHaveBeenCalled()
    })

    it('Rejects with 409 when using taken group-name', async () => {
        const req = {
            body: {
                name: 'Test Group',
                description: 'Group for testing'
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

        const error = new Error('Nimi on jo käytössä')
        error.status = 409
        createNewGroup.mockRejectedValue(error)

        await createGroup(req, res, next)
        expect(res.status).toHaveBeenCalledWith(409)

        expect(res.json).toHaveBeenCalledWith({
            error: 'Nimi on jo käytössä'
        })
        expect(next).not.toHaveBeenCalled()
    })
})

describe('GroupController - getUserGroups', () => {
    beforeEach(()  => {
        vi.clearAllMocks()
    })

    it('returns the users groups as JSON', async () => {
        const groups = [
            {
                id: 1,
                name: 'Test Group 1'
            },
            {
                id: 2,
                name: 'Test Group 2'
            }
        ]
        const req = {
            user: {
                id: 1
            }
        }
        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }
        const next = vi.fn()

        getUserGroupsByUserId.mockResolvedValue(groups)
        await getUserGroups(req, res, next)

        expect(getUserGroupsByUserId).toHaveBeenCalledWith(1)
        expect(res.json).toHaveBeenCalledWith(groups)
        expect(next).not.toHaveBeenCalled()
    })

    it('Handles service errors', async () => {
        const req = {
            user: {
                id: 1
            }
        }
        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }
        const next = vi.fn()
        const error = new Error()

        getUserGroupsByUserId.mockRejectedValue(error)

        await getUserGroups(req, res, next)

        expect(next).toHaveBeenCalledWith(error)
        expect(res.json).not.toHaveBeenCalled()
    })
})

describe('GroupController - getOwnedGroups', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('Returns the users owned groups as JSON', async () => {
        const groups = [
            { id: 1, name: 'Owned Group 1' },
            { id: 2, name: 'Owned Group 2' }
        ]

        const req = {
            user: { id: 1 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()

        getUsersOwnedGroups.mockResolvedValue(groups)

        await getOwnedGroups(req, res, next)

        expect(getUsersOwnedGroups).toHaveBeenCalledWith(1)
        expect(res.json).toHaveBeenCalledWith(groups)
        expect(next).not.toHaveBeenCalled()
    })

    it('Handles service errors', async () => {
        const req = {
            user: { id: 1 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()
        const error = new Error('Database error')

        getUsersOwnedGroups.mockRejectedValue(error)

        await getOwnedGroups(req, res, next)

        expect(next).toHaveBeenCalledWith(error)
        expect(res.json).not.toHaveBeenCalled()
    })
})

describe('GroupController - updateGroup', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('Updates a group and returns the updated group as JSON', async () => {
        const group = {
            id: 1,
            name: 'Updated Group',
            description: 'Updated description'
        }

        const req = {
            params: { id: 1 },
            user: { id: 1 },
            body: {
                name: 'Updated Group',
                description: 'Updated description'
            }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()

        editGroup.mockResolvedValue(group)

        await updateGroup(req, res, next)

        expect(editGroup).toHaveBeenCalledWith(
            1,
            1,
            'Updated Group',
            'Updated description'
        )

        expect(res.json).toHaveBeenCalledWith({
            message: 'Ryhmä päivitetty onnistuneesti',
            group
        })

        expect(next).not.toHaveBeenCalled()
    })

    it('Handles service errors', async () => {
        const req = {
            params: { id: 1 },
            user: { id: 1 },
            body: {
                name: 'Updated Group',
                description: 'Updated description'
            }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()
        const error = new Error('Database error')

        editGroup.mockRejectedValue(error)

        await updateGroup(req, res, next)

        expect(next).toHaveBeenCalledWith(error)
        expect(res.json).not.toHaveBeenCalled()
    })
})

describe('GroupController - deleteGroup', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('Deletes a group successfully', async () => {
        const req = {
            params: { id: 1 },
            user: { id: 1 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()

        deleteOwnedGroup.mockResolvedValue()

        await deleteGroup(req, res, next)

        expect(deleteOwnedGroup).toHaveBeenCalledWith(1, 1)
        expect(res.json).toHaveBeenCalledWith({
            message: 'Ryhmän poisto onnistui'
        })
        expect(next).not.toHaveBeenCalled()
    })

    it('Handles service errors', async () => {
        const req = {
            params: { id: 1 },
            user: { id: 1 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()
        const error = new Error('Database error')

        deleteOwnedGroup.mockRejectedValue(error)

        await deleteGroup(req, res, next)

        expect(next).toHaveBeenCalledWith(error)
        expect(res.json).not.toHaveBeenCalled()
    })
})

describe('GroupController - createJoinRequest', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('Creates a join request and returns status 201', async () => {
        const req = {
            params: { id: 1 },
            user: { id: 2 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()

        sendJoinRequest.mockResolvedValue({ id: 1 })

        await createJoinRequest(req, res, next)

        expect(sendJoinRequest).toHaveBeenCalledWith(1, 2)
        expect(res.status).toHaveBeenCalledWith(201)
        expect(res.json).toHaveBeenCalledWith({
            message: 'Liittymispyyntö lähetetty'
        })
        expect(next).not.toHaveBeenCalled()
    })

    it('Handles service errors', async () => {
        const req = {
            params: { id: 1 },
            user: { id: 2 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()
        const error = new Error('Database error')

        sendJoinRequest.mockRejectedValue(error)

        await createJoinRequest(req, res, next)

        expect(next).toHaveBeenCalledWith(error)
        expect(res.status).not.toHaveBeenCalled()
        expect(res.json).not.toHaveBeenCalled()
    })
})

describe('GroupController - getJoinRequests', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('Returns join requests as JSON', async () => {
        const requests = [
            { id: 1, user_id: 2, group_id: 1 },
            { id: 2, user_id: 3, group_id: 1 }
        ]

        const req = {
            params: { id: 1 },
            user: { id: 1 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()

        getGroupJoinRequests.mockResolvedValue(requests)

        await getJoinRequests(req, res, next)

        expect(getGroupJoinRequests).toHaveBeenCalledWith(1, 1)
        expect(res.json).toHaveBeenCalledWith(requests)
        expect(next).not.toHaveBeenCalled()
    })

    it('Handles service errors', async () => {
        const req = {
            params: { id: 1 },
            user: { id: 1 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()
        const error = new Error('Database error')

        getGroupJoinRequests.mockRejectedValue(error)

        await getJoinRequests(req, res, next)

        expect(next).toHaveBeenCalledWith(error)
        expect(res.json).not.toHaveBeenCalled()
    })
})

describe('GroupController - updateJoinRequest', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('Updates a join request and returns status 201', async () => {
        const request = {
            id: 1,
            group_id: 1,
            user_id: 2,
            status: 'approved'
        }

        const req = {
            params: {
                id: 1,
                requestId: 5
            },
            user: { id: 1 },
            body: { status: 'approved' }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()

        handleJoinRequest.mockResolvedValue(request)

        await updateJoinRequest(req, res, next)

        expect(handleJoinRequest).toHaveBeenCalledWith(
            1,
            5,
            1,
            'approved'
        )
        expect(res.status).toHaveBeenCalledWith(201)
        expect(res.json).toHaveBeenCalledWith({
            message: 'Liittymispyyntö käsitelty',
            request
        })
        expect(next).not.toHaveBeenCalled()
    })

    it('Handles service errors', async () => {
        const req = {
            params: {
                id: 1,
                requestId: 5
            },
            user: { id: 1 },
            body: { status: 'approved' }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()
        const error = new Error('Database error')

        handleJoinRequest.mockRejectedValue(error)

        await updateJoinRequest(req, res, next)

        expect(next).toHaveBeenCalledWith(error)
        expect(res.status).not.toHaveBeenCalled()
        expect(res.json).not.toHaveBeenCalled()
    })
})


describe('GroupController - getMembers', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('Returns group members as JSON', async () => {
        const members = [
            { id: 1, username: 'User1', role: 'admin' },
            { id: 2, username: 'User2', role: 'member' }
        ]

        const req = {
            params: { id: 1 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()

        getGroupMembers.mockResolvedValue(members)

        await getMembers(req, res, next)

        expect(getGroupMembers).toHaveBeenCalledWith(1)
        expect(res.json).toHaveBeenCalledWith(members)
        expect(next).not.toHaveBeenCalled()
    })

    it('Handles service errors', async () => {
        const req = {
            params: { id: 1 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()
        const error = new Error('Database error')

        getGroupMembers.mockRejectedValue(error)

        await getMembers(req, res, next)

        expect(next).toHaveBeenCalledWith(error)
        expect(res.json).not.toHaveBeenCalled()
    })
})

describe('GroupController - deleteMember', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('Deletes a group member successfully', async () => {
        const req = {
            params: {
                id: 1,
                userId: 2
            },
            user: { id: 1 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()

        removeGroupMember.mockResolvedValue()

        await deleteMember(req, res, next)

        expect(removeGroupMember).toHaveBeenCalledWith(1, 2, 1)
        expect(res.status).toHaveBeenCalledWith(200)
        expect(res.json).toHaveBeenCalledWith({
            message: 'Jäsen poistettu'
        })
        expect(next).not.toHaveBeenCalled()
    })

    it('Handles service errors', async () => {
        const req = {
            params: {
                id: 1,
                userId: 2
            },
            user: { id: 1 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()
        const error = new Error('Database error')

        removeGroupMember.mockRejectedValue(error)

        await deleteMember(req, res, next)

        expect(next).toHaveBeenCalledWith(error)
        expect(res.status).not.toHaveBeenCalled()
        expect(res.json).not.toHaveBeenCalled()
    })
})

describe('GroupController - updateMemberRole', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('Updates a member role successfully', async () => {
        const member = {
            id: 2,
            username: 'User2',
            role: 'admin'
        }

        const req = {
            params: {
                id: 1,
                userId: 2
            },
            user: { id: 1 },
            body: { role: 'admin' }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()

        changeMemberRole.mockResolvedValue(member)

        await updateMemberRole(req, res, next)

        expect(changeMemberRole).toHaveBeenCalledWith(1, 2, 'admin', 1)
        expect(res.json).toHaveBeenCalledWith({
            message: 'Rooli päivitetty',
            member
        })
        expect(next).not.toHaveBeenCalled()
    })

    it('Handles service errors', async () => {
        const req = {
            params: {
                id: 1,
                userId: 2
            },
            user: { id: 1 },
            body: { role: 'admin' }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()
        const error = new Error('Database error')

        changeMemberRole.mockRejectedValue(error)

        await updateMemberRole(req, res, next)

        expect(next).toHaveBeenCalledWith(error)
        expect(res.json).not.toHaveBeenCalled()
    })
})

describe('GroupController - getGroup', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('Returns a group as JSON', async () => {
        const group = {
            id: 1,
            name: 'Test Group',
            description: 'A group for testing'
        }

        const req = {
            params: { id: 1 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()

        getGroupById.mockResolvedValue(group)

        await getGroup(req, res, next)

        expect(getGroupById).toHaveBeenCalledWith(1)
        expect(res.json).toHaveBeenCalledWith(group)
        expect(next).not.toHaveBeenCalled()
    })

    it('Handles service errors', async () => {
        const req = {
            params: { id: 1 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()
        const error = new Error('Database error')

        getGroupById.mockRejectedValue(error)

        await getGroup(req, res, next)

        expect(next).toHaveBeenCalledWith(error)
        expect(res.json).not.toHaveBeenCalled()
    })
})

describe('GroupController - transferOwner', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('Transfers group ownership successfully', async () => {
        const req = {
            params: { id: 1 },
            user: { id: 1 },
            body: { newOwnerId: 2 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()

        transferGroupOwnership.mockResolvedValue()

        await transferOwner(req, res, next)

        expect(transferGroupOwnership).toHaveBeenCalledWith(1, 1, 2)
        expect(res.json).toHaveBeenCalledWith({
            message: 'Omistajuus siirretty'
        })
        expect(next).not.toHaveBeenCalled()
    })

    it('Handles service errors', async () => {
        const req = {
            params: { id: 1 },
            user: { id: 1 },
            body: { newOwnerId: 2 }
        }

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        }

        const next = vi.fn()
        const error = new Error('Database error')

        transferGroupOwnership.mockRejectedValue(error)

        await transferOwner(req, res, next)

        expect(next).toHaveBeenCalledWith(error)
        expect(res.json).not.toHaveBeenCalled()
    })
})