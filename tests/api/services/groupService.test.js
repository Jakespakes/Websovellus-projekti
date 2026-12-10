
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Mockataan tietokantamallin funktiot.
vi.mock('../../../api/models/groupModel.js', () => ({
    createGroupWithMembers: vi.fn(),
    getGroupsByUserId: vi.fn(),
    getOwnedGroupsByUserId: vi.fn(),
    deleteGroup: vi.fn(),
    getGroupByGroupId: vi.fn(),
    updateOwnedGroup: vi.fn(),
    createJoinRequest: vi.fn(),
    getJoinRequestsByGroupId: vi.fn(),
    getJoinRequestsById: vi.fn(),
    processJoinRequest: vi.fn(),
    getGroupMembersByGroupId: vi.fn(),
    removeMember: vi.fn(),
    updateMemberRole: vi.fn(),
    transferOwnership: vi.fn(),
    getGroupMember: vi.fn(),
    getPendingJoinRequest: vi.fn()
}))

import {
    createGroupWithMembers,
    getGroupByGroupId,
    deleteGroup,
    getGroupsByUserId,
    createJoinRequest,
    getOwnedGroupsByUserId,
    getJoinRequestsByGroupId,
    getJoinRequestsById,
    processJoinRequest,
    getGroupMembersByGroupId,
    removeMember,
    updateMemberRole,
    getGroupMember,
    transferOwnership,
    getPendingJoinRequest,
    getAllGroups,
    searchGroups
} from '../../../api/models/groupModel.js'

import {
    createNewGroup,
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

describe('createNewGroup', () => {

    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('creates a group with valid information', async () => {
        const group = {
            id: 1,
            name: 'Test Group',
            description: 'A test group',
            owner_id: 5
        }

        createGroupWithMembers.mockResolvedValue(group)

        const result = await createNewGroup(
            'Test Group',
            'A test group',
            5
        )

        // Tarkistetaan, että mallifunktiota kutsutaan oikeilla tiedoilla.
        expect(createGroupWithMembers).toHaveBeenCalledWith(
            'Test Group',
            'A test group',
            5
        )

        expect(result).toEqual(group)
    })

    it('trims whitespace from the group name and description', async () => {
        createGroupWithMembers.mockResolvedValue({ id: 1 })

        await createNewGroup(
            '  Test Group  ',
            '  A test group  ',
            5
        )

        expect(createGroupWithMembers).toHaveBeenCalledWith(
            'Test Group',
            'A test group',
            5
        )
    })

    it('rejects an empty group name', async () => {
        await expect(
            createNewGroup('', 'A test group', 5)
        ).rejects.toThrow('Anna kelvollinen ryhmän nimi')

        expect(createGroupWithMembers).not.toHaveBeenCalled()
    })

    it('rejects a group name shorter than 3 characters', async () => {
        await expect(
            createNewGroup('AB', 'A test group', 5)
        ).rejects.toThrow(
            'Ryhmän nimessä täytyy olla vähintään 3 merkkiä'
        )

        expect(createGroupWithMembers).not.toHaveBeenCalled()
    })

    it('uses null when the description is empty', async () => {
        createGroupWithMembers.mockResolvedValue({ id: 1 })

        await createNewGroup('Test Group', '   ', 5)

        expect(createGroupWithMembers).toHaveBeenCalledWith(
            'Test Group',
            null,
            5
        )
    })
})


describe('deleteOwnedGroup', () => {

    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('deletes a group when the user is the owner', async () => {

        const group = {
            id: 1,
            name: 'Test Group',
            owner_id: 5
        }

        // Simulate finding the group in the database.
        getGroupByGroupId.mockResolvedValue(group)

        // Simulate successful deletion.
        deleteGroup.mockResolvedValue(group)

        const result = await deleteOwnedGroup(1, 5)

        expect(getGroupByGroupId).toHaveBeenCalledWith(1)
        expect(deleteGroup).toHaveBeenCalledWith(1)
        expect(result).toEqual(group)
    })

    it('rejects deletion when the group does not exist', async () => {

        getGroupByGroupId.mockResolvedValue(null)

        await expect(
            deleteOwnedGroup(1, 5)
        ).rejects.toMatchObject({
            status: 404
        })

        expect(deleteGroup).not.toHaveBeenCalled()
    })

    it('rejects deletion when the user is not the owner', async () => {

        const group = {
            id: 1,
            name: 'Test Group',
            owner_id: 10
        }

        getGroupByGroupId.mockResolvedValue(group)

        await expect(
            deleteOwnedGroup(1, 5)
        ).rejects.toMatchObject({
            status: 403
        })

        expect(deleteGroup).not.toHaveBeenCalled()
    })

    it('rejects deletion when the group ID is missing', async () => {

        await expect(
            deleteOwnedGroup(null, 5)
        ).rejects.toThrow('Ryhmän tunnus (id) on pakollinen')

        expect(getGroupByGroupId).not.toHaveBeenCalled()
    })

    it('rejects deletion when the user ID is missing', async () => {

        await expect(
            deleteOwnedGroup(1, null)
        ).rejects.toThrow('Käyttäjän tunnus (id) on pakollinen')

        expect(getGroupByGroupId).not.toHaveBeenCalled()
    })

})

describe('sendJoinRequest', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('sends a join request when the user is not a member', async () => {
        const joinRequest = { id: 1, group_id: 5, user_id: 10 }

        // The user currently belongs to no groups.
        getGroupsByUserId.mockResolvedValue([])

        // Mock the result of creating the join request.
        createJoinRequest.mockResolvedValue(joinRequest)

        const result = await sendJoinRequest(5, 10)

        expect(getGroupsByUserId).toHaveBeenCalledWith(10)
        expect(createJoinRequest).toHaveBeenCalledWith(5, 10)
        expect(result).toEqual(joinRequest)
    })

    it('rejects a join request when the user is already a member', async () => {
        // The user already belongs to group 5.
        getGroupsByUserId.mockResolvedValue([
            { id: 5, name: 'Test Group' }
        ])

        await expect(sendJoinRequest(5, 10))
            .rejects.toMatchObject({ status: 409 })

        // A join request should not be created.
        expect(createJoinRequest).not.toHaveBeenCalled()
    })

    it('allows a join request when the user belongs to a different group', async () => {
        getGroupsByUserId.mockResolvedValue([
            { id: 8, name: 'Another Group' }
        ])

        createJoinRequest.mockResolvedValue({ id: 2 })

        await sendJoinRequest(5, 10)

        expect(createJoinRequest).toHaveBeenCalledWith(5, 10)
    })
})

describe('getGroupJoinRequests', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('returns join requests when the user owns the group', async () => {
        const joinRequests = [
            { id: 1, group_id: 5, user_id: 10 },
            { id: 2, group_id: 5, user_id: 11 }
        ]

        // Mock the groups owned by the user.
        getOwnedGroupsByUserId.mockResolvedValue([
            { id: 5, name: 'Test Group' }
        ])

        // Mock the join requests belonging to the group.
        getJoinRequestsByGroupId.mockResolvedValue(joinRequests)

        const result = await getGroupJoinRequests(5, 10)

        expect(getOwnedGroupsByUserId).toHaveBeenCalledWith(10)
        expect(getJoinRequestsByGroupId).toHaveBeenCalledWith(5)
        expect(result).toEqual(joinRequests)
    })

    it('rejects the request when the user does not own the group', async () => {
        getOwnedGroupsByUserId.mockResolvedValue([
            { id: 8, name: 'Another Group' }
        ])

        await expect(getGroupJoinRequests(5, 10))
            .rejects.toMatchObject({ status: 403 })

        expect(getJoinRequestsByGroupId).not.toHaveBeenCalled()
    })

    it('rejects the request when the user owns no groups', async () => {
        getOwnedGroupsByUserId.mockResolvedValue([])

        await expect(getGroupJoinRequests(5, 10))
            .rejects.toMatchObject({ status: 403 })

        expect(getJoinRequestsByGroupId).not.toHaveBeenCalled()
    })
})

describe('handleJoinRequest', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('approves a join request when the user owns the group', async () => {
        const joinRequest = { id: 3, group_id: 5, user_id: 10 }
        const updatedRequest = { ...joinRequest, status: 'approved' }

        getOwnedGroupsByUserId.mockResolvedValue([
            { id: 5, name: 'Test Group' }
        ])
        getJoinRequestsById.mockResolvedValue(joinRequest)
        processJoinRequest.mockResolvedValue(updatedRequest)

        const result = await handleJoinRequest(5, 3, 10, 'approved')

        expect(getOwnedGroupsByUserId).toHaveBeenCalledWith(10)
        expect(getJoinRequestsById).toHaveBeenCalledWith(3)
        expect(processJoinRequest).toHaveBeenCalledWith(3, 'approved')
        expect(result).toEqual(updatedRequest)
    })

    it('rejects a join request when the user owns the group', async () => {
        const joinRequest = { id: 3, group_id: 5, user_id: 10 }
        const updatedRequest = { ...joinRequest, status: 'rejected' }

        getOwnedGroupsByUserId.mockResolvedValue([
            { id: 5, name: 'Test Group' }
        ])
        getJoinRequestsById.mockResolvedValue(joinRequest)
        processJoinRequest.mockResolvedValue(updatedRequest)

        const result = await handleJoinRequest(5, 3, 10, 'rejected')

        expect(processJoinRequest).toHaveBeenCalledWith(3, 'rejected')
        expect(result).toEqual(updatedRequest)
    })

    it('rejects an invalid status', async () => {
        await expect(handleJoinRequest(5, 3, 10, 'pending'))
            .rejects.toMatchObject({ status: 400 })

        expect(getOwnedGroupsByUserId).not.toHaveBeenCalled()
    })

    it('rejects the request when the user does not own the group', async () => {
        getOwnedGroupsByUserId.mockResolvedValue([
            { id: 8, name: 'Another Group' }
        ])

        await expect(handleJoinRequest(5, 3, 10, 'approved'))
            .rejects.toMatchObject({ status: 403 })

        expect(getJoinRequestsById).not.toHaveBeenCalled()
    })

    it('rejects a nonexistent join request', async () => {
        getOwnedGroupsByUserId.mockResolvedValue([
            { id: 5, name: 'Test Group' }
        ])
        getJoinRequestsById.mockResolvedValue(null)

        await expect(handleJoinRequest(5, 3, 10, 'approved'))
            .rejects.toMatchObject({ status: 404 })

        expect(processJoinRequest).not.toHaveBeenCalled()
    })
})

describe('getGroupMembers', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('returns the members of a group', async () => {
        const members = [
            { id: 1, username: 'Alice', role: 'admin' },
            { id: 2, username: 'Bob', role: 'member' }
        ]

        getGroupMembersByGroupId.mockResolvedValue(members)

        const result = await getGroupMembers(5)

        expect(getGroupMembersByGroupId).toHaveBeenCalledWith(5)
        expect(result).toEqual(members)
    })

    it('returns an empty array when the group has no members', async () => {
        getGroupMembersByGroupId.mockResolvedValue([])

        const result = await getGroupMembers(5)

        expect(getGroupMembersByGroupId).toHaveBeenCalledWith(5)
        expect(result).toEqual([])
    })

    it('returns the model result without modifying it', async () => {
        const members = [{ id: 3, username: 'Charlie', role: 'member' }]

        getGroupMembersByGroupId.mockResolvedValue(members)

        const result = await getGroupMembers(8)

        expect(result).toBe(members)
    })
})

describe('removeGroupMember', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('removes a member when the user is the group owner', async () => {
        const group = {
            id: 5,
            name: 'Test Group',
            owner_id: 1
        }

        const owner = {
            group_id: 5,
            user_id: 1,
            role: 'admin'
        }

        const targetMember = {
            group_id: 5,
            user_id: 10,
            role: 'member'
        }

        const removedMember = {
            group_id: 5,
            user_id: 10
        }

        getGroupByGroupId.mockResolvedValue(group)
        getGroupMember
            .mockResolvedValueOnce(owner)
            .mockResolvedValueOnce(targetMember)

        removeMember.mockResolvedValue(removedMember)

        const result = await removeGroupMember(5, 10, 1)

        expect(getGroupByGroupId).toHaveBeenCalledWith(5)
        expect(getGroupMember).toHaveBeenNthCalledWith(1, 5, 1)
        expect(getGroupMember).toHaveBeenNthCalledWith(2, 5, 10)
        expect(removeMember).toHaveBeenCalledWith(5, 10)
        expect(result).toEqual(removedMember)
    })

    it('rejects removal when the user is not a group member', async () => {
        getGroupByGroupId.mockResolvedValue({
            id: 5,
            owner_id: 1
        })

        getGroupMember.mockResolvedValue(null)

        await expect(removeGroupMember(5, 10, 2))
            .rejects.toMatchObject({ status: 403 })

        expect(removeMember).not.toHaveBeenCalled()
    })

    it('prevents the owner from removing themselves', async () => {
        getGroupByGroupId.mockResolvedValue({
            id: 5,
            owner_id: 1
        })

        await expect(removeGroupMember(5, 1, 1))
            .rejects.toMatchObject({ status: 409 })

        // The owner must transfer ownership before leaving.
        expect(getGroupMember).not.toHaveBeenCalled()
        expect(removeMember).not.toHaveBeenCalled()
    })
})

describe('changeMemberRole', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('changes a member role when the user is the group owner', async () => {
        const updatedMember = {
            group_id: 5,
            user_id: 10,
            role: 'admin'
        }

        getOwnedGroupsByUserId.mockResolvedValue([
            { id: 5, name: 'Test Group', owner_id: 1 }
        ])

        updateMemberRole.mockResolvedValue(updatedMember)

        const result = await changeMemberRole(5, 10, 'admin', 1)

        expect(getOwnedGroupsByUserId).toHaveBeenCalledWith(1)
        expect(updateMemberRole).toHaveBeenCalledWith(5, 10, 'admin')
        expect(result).toEqual(updatedMember)
    })

    it('rejects an invalid role', async () => {
        await expect(changeMemberRole(5, 10, 'moderator', 1))
            .rejects.toMatchObject({ status: 400 })

        expect(getOwnedGroupsByUserId).not.toHaveBeenCalled()
        expect(updateMemberRole).not.toHaveBeenCalled()
    })

    it('rejects role changes when the user is not the group owner', async () => {
        getOwnedGroupsByUserId.mockResolvedValue([
            { id: 8, name: 'Another Group', owner_id: 1 }
        ])

        await expect(changeMemberRole(5, 10, 'admin', 1))
            .rejects.toMatchObject({ status: 403 })

        expect(updateMemberRole).not.toHaveBeenCalled()
    })

    it('prevents changing the group owner role', async () => {
        getOwnedGroupsByUserId.mockResolvedValue([
            { id: 5, name: 'Test Group', owner_id: 1 }
        ])

        await expect(changeMemberRole(5, 1, 'member', 1))
            .rejects.toMatchObject({ status: 409 })

        expect(updateMemberRole).not.toHaveBeenCalled()
    })
})

describe('getGroupById', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('returns a group when it exists', async () => {
        const group = {
            id: 5,
            name: 'Test Group',
            description: 'A test group'
        }

        getGroupByGroupId.mockResolvedValue(group)

        const result = await getGroupById(5)

        expect(getGroupByGroupId).toHaveBeenCalledWith(5)
        expect(result).toEqual(group)
    })

    it('rejects an invalid group ID', async () => {
        await expect(getGroupById(null))
            .rejects.toMatchObject({ status: 400 })

        expect(getGroupByGroupId).not.toHaveBeenCalled()
    })

    it('rejects when the group does not exist', async () => {
        getGroupByGroupId.mockResolvedValue(null)

        await expect(getGroupById(5))
            .rejects.toMatchObject({ status: 404 })
    })
})

describe('transferGroupOwnership', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('transfers ownership when the current owner requests it', async () => {
        const group = {
            id: 5,
            name: 'Test Group',
            owner_id: 1
        }

        const newOwner = {
            id: 10,
            group_id: 5,
            role: 'member'
        }

        const updatedGroup = {
            ...group,
            owner_id: 10
        }

        getGroupByGroupId.mockResolvedValue(group)
        getGroupMember.mockResolvedValue(newOwner)
        transferOwnership.mockResolvedValue(updatedGroup)

        const result = await transferGroupOwnership(5, 1, 10)

        expect(getGroupByGroupId).toHaveBeenCalledWith(5)
        expect(getGroupMember).toHaveBeenCalledWith(5, 10)
        expect(transferOwnership).toHaveBeenCalledWith(5, 1, 10)
        expect(result).toEqual(updatedGroup)
    })

    it('rejects ownership transfer when the user is not the owner', async () => {
        getGroupByGroupId.mockResolvedValue({
            id: 5,
            name: 'Test Group',
            owner_id: 2
        })

        await expect(transferGroupOwnership(5, 1, 10))
            .rejects.toMatchObject({ status: 403 })

        expect(getGroupMember).not.toHaveBeenCalled()
        expect(transferOwnership).not.toHaveBeenCalled()
    })

    it('rejects ownership transfer when the new owner is not a group member', async () => {
        getGroupByGroupId.mockResolvedValue({
            id: 5,
            name: 'Test Group',
            owner_id: 1
        })

        getGroupMember.mockResolvedValue(null)

        await expect(transferGroupOwnership(5, 1, 10))
            .rejects.toMatchObject({ status: 400 })

        expect(transferOwnership).not.toHaveBeenCalled()
    })

    it('rejects ownership transfer when the group does not exist', async () => {
        getGroupByGroupId.mockResolvedValue(null)

        await expect(transferGroupOwnership(5, 1, 10))
            .rejects.toMatchObject({ status: 404 })

        expect(getGroupMember).not.toHaveBeenCalled()
        expect(transferOwnership).not.toHaveBeenCalled()
    })
})