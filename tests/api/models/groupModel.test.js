import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
    connect: vi.fn(),
    poolQuery: vi.fn(),
    clientQuery: vi.fn(),
    release: vi.fn()
}))

vi.mock('../../../api/models/db.js', () => ({
    pool: {
        connect: mocks.connect,
        query: mocks.poolQuery
    }
}))

import {
    createGroupWithMembers,
    getGroupByGroupId,
    getGroupsByUserId,
    getOwnedGroupsByUserId,
    updateOwnedGroup,
    deleteGroup,
    createJoinRequest,
    getJoinRequestsByGroupId,
    getJoinRequestsById,
    processJoinRequest,
    getGroupMember,
    getGroupMembersByGroupId,
    removeMember,
    updateMemberRole,
    transferOwnership
} from '../../../api/models/groupModel.js'

// Reset mocks and prepare a mock database client before every test.
beforeEach(() => {
    vi.clearAllMocks()

    mocks.clientQuery.mockReset()
    mocks.clientQuery.mockResolvedValue({ rows: [] })

    mocks.poolQuery.mockReset()
    mocks.poolQuery.mockResolvedValue({ rows: [] })

    mocks.connect.mockResolvedValue({
        query: mocks.clientQuery,
        release: mocks.release
    })
})

describe('GroupModel - createGroupWithMembers', () => {
    it('Creates a group and adds the owner as admin', async () => {
        const group = {
            id: 1,
            name: 'Test Group',
            description: 'Testing',
            owner_id: 5
        }

        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] }) // BEGIN
            .mockResolvedValueOnce({ rows: [group] }) // INSERT group
            .mockResolvedValueOnce({ rows: [] }) // INSERT member
            .mockResolvedValueOnce({ rows: [] }) // COMMIT

        const result = await createGroupWithMembers('Test Group', 'Testing', 5)

        expect(result).toEqual(group)
        expect(mocks.connect).toHaveBeenCalled()
        expect(mocks.clientQuery).toHaveBeenCalledTimes(4)
        expect(mocks.clientQuery).toHaveBeenNthCalledWith(1, 'BEGIN')
        expect(mocks.clientQuery).toHaveBeenNthCalledWith(
            3,
            'INSERT INTO group_members (group_id, user_id, role) VALUES ($1, $2, $3)',
            [1, 5, 'admin']
        )
        expect(mocks.clientQuery).toHaveBeenNthCalledWith(4, 'COMMIT')
        expect(mocks.release).toHaveBeenCalled()
    })

    it('Returns a 409 error when the group name already exists', async () => {
        const error = new Error('Duplicate name')
        error.code = '23505'

        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] }) // BEGIN
            .mockRejectedValueOnce(error) // INSERT group fails

        await expect(
            createGroupWithMembers('Test Group', 'Testing', 5)
        ).rejects.toMatchObject({
            message: 'Nimi on jo käytössä',
            status: 409
        })

        expect(mocks.clientQuery).toHaveBeenCalledWith('ROLLBACK')
        expect(mocks.release).toHaveBeenCalled()
    })

    it('Rolls back and throws other database errors', async () => {
        const error = new Error('Database error')

        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] })
            .mockRejectedValueOnce(error)

        await expect(
            createGroupWithMembers('Test Group', 'Testing', 5)
        ).rejects.toThrow('Database error')

        expect(mocks.clientQuery).toHaveBeenCalledWith('ROLLBACK')
        expect(mocks.release).toHaveBeenCalled()
    })
})

describe('GroupModel - getGroupByGroupId', () => {
    it('Returns a group by its ID', async () => {
        const group = { id: 1, name: 'Test Group' }

        mocks.clientQuery.mockResolvedValueOnce({ rows: [group] })

        const result = await getGroupByGroupId(1)

        expect(result).toEqual(group)
        expect(mocks.clientQuery).toHaveBeenCalledWith(
            'SELECT * FROM groups WHERE id = $1',
            [1]
        )
        expect(mocks.release).toHaveBeenCalled()
    })
})

describe('GroupModel - getGroupsByUserId', () => {
    it('Returns groups belonging to a user', async () => {
        const groups = [
            { id: 1, name: 'Group 1' },
            { id: 2, name: 'Group 2' }
        ]

        mocks.clientQuery.mockResolvedValueOnce({ rows: groups })

        const result = await getGroupsByUserId(5)

        expect(result).toEqual(groups)
        expect(mocks.clientQuery).toHaveBeenCalledWith(
            expect.stringContaining('WHERE gm.user_id = $1'),
            [5]
        )
        expect(mocks.release).toHaveBeenCalled()
    })
})

describe('GroupModel - getOwnedGroupsByUserId', () => {
    it('Returns groups owned by a user', async () => {
        const groups = [{ id: 1, name: 'Owned Group', owner_id: 5 }]

        mocks.clientQuery.mockResolvedValueOnce({ rows: groups })

        const result = await getOwnedGroupsByUserId(5)

        expect(result).toEqual(groups)
        expect(mocks.clientQuery).toHaveBeenCalledWith(
            'SELECT * FROM groups WHERE owner_id = $1 ORDER BY name ASC',
            [5]
        )
        expect(mocks.release).toHaveBeenCalled()
    })
})

describe('GroupModel - updateOwnedGroup', () => {
    it('Updates a group and returns the updated group', async () => {
        const group = {
            id: 1,
            name: 'Updated Group',
            description: 'Updated description'
        }

        mocks.clientQuery.mockResolvedValueOnce({ rows: [group] })

        const result = await updateOwnedGroup(1, 5, 'Updated Group', 'Updated description')

        expect(result).toEqual(group)
        expect(mocks.clientQuery).toHaveBeenCalledWith(
            expect.stringContaining('UPDATE groups SET name'),
            ['Updated Group', 'Updated description', 1, 5]
        )
        expect(mocks.release).toHaveBeenCalled()
    })
})

describe('GroupModel - deleteGroup', () => {
    it('Deletes a group successfully', async () => {
        await deleteGroup(1)

        expect(mocks.clientQuery).toHaveBeenCalledWith('BEGIN')
        expect(mocks.clientQuery).toHaveBeenCalledWith(
            'DELETE FROM groups WHERE id = $1',
            [1]
        )
        expect(mocks.clientQuery).toHaveBeenCalledWith('COMMIT')
        expect(mocks.release).toHaveBeenCalled()
    })

    it('Rolls back when deleting a group fails', async () => {
        const error = new Error('Database error')

        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] })
            .mockRejectedValueOnce(error)

        await expect(deleteGroup(1)).rejects.toThrow('Database error')

        expect(mocks.clientQuery).toHaveBeenCalledWith('ROLLBACK')
        expect(mocks.release).toHaveBeenCalled()
    })
})


describe('GroupModel - createJoinRequest', () => {
    it('Creates a join request and returns it', async () => {
        const request = {
            id: 1,
            group_id: 5,
            user_id: 2,
            status: 'pending'
        }

        // Mock the transaction queries in their execution order.
        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] }) // BEGIN
            .mockResolvedValueOnce({ rows: [request] }) // INSERT
            .mockResolvedValueOnce({ rows: [] }) // COMMIT

        const result = await createJoinRequest(5, 2)

        expect(result).toEqual(request)

        // Verify that a database client was acquired.
        expect(mocks.connect).toHaveBeenCalled()

        // Verify the INSERT query and its parameters.
        expect(mocks.clientQuery).toHaveBeenNthCalledWith(
            2,
            expect.stringContaining('INSERT INTO join_requests'),
            [5, 2]
        )

        // Verify that the transaction was completed.
        expect(mocks.clientQuery).toHaveBeenNthCalledWith(1, 'BEGIN')
        expect(mocks.clientQuery).toHaveBeenNthCalledWith(3, 'COMMIT')

        // Verify that the database client was released.
        expect(mocks.release).toHaveBeenCalled()
    })
})


describe('GroupModel - getJoinRequestsByGroupId', () => {
    it('Returns pending join requests for a group', async () => {
        const requests = [
            { id: 1, user_id: 2, status: 'pending' },
            { id: 2, user_id: 3, status: 'pending' }
        ]

        mocks.poolQuery.mockResolvedValueOnce({ rows: requests })

        const result = await getJoinRequestsByGroupId(5)

        expect(result).toEqual(requests)
        expect(mocks.poolQuery).toHaveBeenCalledWith(
            expect.stringContaining("jr.status = 'pending'"),
            [5]
        )
    })
})

describe('GroupModel - getJoinRequestsById', () => {
    it('Returns a join request by its ID', async () => {
        const request = { id: 1, group_id: 5, user_id: 2 }

        mocks.poolQuery.mockResolvedValueOnce({ rows: [request] })

        const result = await getJoinRequestsById(1)

        expect(result).toEqual(request)
        expect(mocks.poolQuery).toHaveBeenCalledWith(
            'SELECT * FROM join_requests WHERE id = $1',
            [1]
        )
    })
})

describe('GroupModel - processJoinRequest', () => {
    it('Approves a join request and adds the user as a member', async () => {
        const request = {
            id: 1,
            group_id: 5,
            user_id: 2,
            status: 'approved'
        }

        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] }) // BEGIN
            .mockResolvedValueOnce({ rows: [request] }) // UPDATE request
            .mockResolvedValueOnce({ rows: [] }) // INSERT member
            .mockResolvedValueOnce({ rows: [] }) // COMMIT

        const result = await processJoinRequest(1, 'approved')

        expect(result).toEqual(request)
        expect(mocks.clientQuery).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO group_members'),
            [5, 2]
        )
        expect(mocks.clientQuery).toHaveBeenCalledWith('COMMIT')
        expect(mocks.release).toHaveBeenCalled()
    })

    it('Rejects a join request without adding a member', async () => {
        const request = {
            id: 1,
            group_id: 5,
            user_id: 2,
            status: 'rejected'
        }

        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] })
            .mockResolvedValueOnce({ rows: [request] })
            .mockResolvedValueOnce({ rows: [] }) // COMMIT

        const result = await processJoinRequest(1, 'rejected')

        expect(result).toEqual(request)
        expect(mocks.clientQuery).toHaveBeenCalledTimes(3)
        expect(mocks.clientQuery).not.toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO group_members'),
            expect.anything()
        )
        expect(mocks.release).toHaveBeenCalled()
    })

    it('Rolls back when processing a request fails', async () => {
        const error = new Error('Database error')

        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] })
            .mockRejectedValueOnce(error)

        await expect(processJoinRequest(1, 'approved'))
            .rejects.toThrow('Database error')

        expect(mocks.clientQuery).toHaveBeenCalledWith('ROLLBACK')
        expect(mocks.release).toHaveBeenCalled()
    })
})

describe('GroupModel - getGroupMember', () => {
    it('Returns a specific group member', async () => {
        const member = { group_id: 1, user_id: 2, role: 'member' }

        mocks.poolQuery.mockResolvedValueOnce({ rows: [member] })

        const result = await getGroupMember(1, 2)

        expect(result).toEqual(member)
        expect(mocks.poolQuery).toHaveBeenCalledWith(
            expect.stringContaining('WHERE group_id = $1 AND user_id = $2'),
            [1, 2]
        )
    })
})

describe('GroupModel - getGroupMembersByGroupId', () => {
    it('Returns all members of a group', async () => {
        const members = [
            { id: 1, username: 'Admin', role: 'admin' },
            { id: 2, username: 'Member', role: 'member' }
        ]

        mocks.poolQuery.mockResolvedValueOnce({ rows: members })

        const result = await getGroupMembersByGroupId(1)

        expect(result).toEqual(members)
        expect(mocks.poolQuery).toHaveBeenCalledWith(
            expect.stringContaining('WHERE gm.group_id = $1'),
            [1]
        )
    })
})

describe('GroupModel - removeMember', () => {
    it('Removes a member and returns the removed member', async () => {
        const member = { group_id: 1, user_id: 2, role: 'member' }

        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] }) // BEGIN
            .mockResolvedValueOnce({ rows: [member] }) // DELETE
            .mockResolvedValueOnce({ rows: [] }) // COMMIT

        const result = await removeMember(1, 2)

        expect(result).toEqual(member)
        expect(mocks.clientQuery).toHaveBeenCalledWith(
            expect.stringContaining('DELETE FROM group_members'),
            [1, 2]
        )
        expect(mocks.clientQuery).toHaveBeenCalledWith('COMMIT')
        expect(mocks.release).toHaveBeenCalled()
    })

    it('Rolls back when removing a member fails', async () => {
        const error = new Error('Database error')

        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] })
            .mockRejectedValueOnce(error)

        await expect(removeMember(1, 2)).rejects.toThrow('Database error')

        expect(mocks.clientQuery).toHaveBeenCalledWith('ROLLBACK')
        expect(mocks.release).toHaveBeenCalled()
    })
})

describe('GroupModel - updateMemberRole', () => {
    it('Updates a member role and returns the updated member', async () => {
        const member = { group_id: 1, user_id: 2, role: 'admin' }

        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] }) // BEGIN
            .mockResolvedValueOnce({ rows: [member] }) // UPDATE
            .mockResolvedValueOnce({ rows: [] }) // COMMIT

        const result = await updateMemberRole(1, 2, 'admin')

        expect(result).toEqual(member)
        expect(mocks.clientQuery).toHaveBeenCalledWith(
            expect.stringContaining('UPDATE group_members SET role'),
            ['admin', 1, 2]
        )
        expect(mocks.clientQuery).toHaveBeenCalledWith('COMMIT')
        expect(mocks.release).toHaveBeenCalled()
    })

    it('Rolls back when updating a member role fails', async () => {
        const error = new Error('Database error')

        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] })
            .mockRejectedValueOnce(error)

        await expect(updateMemberRole(1, 2, 'admin'))
            .rejects.toThrow('Database error')

        expect(mocks.clientQuery).toHaveBeenCalledWith('ROLLBACK')
        expect(mocks.release).toHaveBeenCalled()
    })
})

describe('GroupModel - transferOwnership', () => {
    it('Transfers ownership and updates the new owners role', async () => {
        await transferOwnership(1, 5, 2)

        expect(mocks.clientQuery).toHaveBeenCalledWith('BEGIN')

        expect(mocks.clientQuery).toHaveBeenCalledWith(
            expect.stringContaining('UPDATE groups SET owner_id'),
            [2, 1, 5]
        )

        expect(mocks.clientQuery).toHaveBeenCalledWith(
            expect.stringContaining("SET role = 'admin'"),
            [1, 2]
        )

        expect(mocks.clientQuery).toHaveBeenCalledWith('COMMIT')
        expect(mocks.release).toHaveBeenCalled()
    })

    it('Rolls back when transferring ownership fails', async () => {
        const error = new Error('Database error')

        mocks.clientQuery
            .mockResolvedValueOnce({ rows: [] }) // BEGIN
            .mockRejectedValueOnce(error) // UPDATE groups

        await expect(transferOwnership(1, 5, 2))
            .rejects.toThrow('Database error')

        expect(mocks.clientQuery).toHaveBeenCalledWith('ROLLBACK')
        expect(mocks.release).toHaveBeenCalled()
    })
})