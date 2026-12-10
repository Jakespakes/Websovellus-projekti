
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Mock the database connection.
vi.mock('../../../api/models/db.js', () => ({
    pool: {
        query: vi.fn()
    }
}))

import { pool } from '../../../api/models/db.js'

import {
    createMessage,
    getMessagesByGroupId,
    getMessageById,
    updateMessage,
    deleteMessage
} from '../../../api/models/messageModel.js'

describe('MessageModel', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('createMessage', () => {
        it('creates a message and returns the created record', async () => {
            const message = {
                id: 1,
                group_id: 5,
                user_id: 10,
                content: 'Hello!',
                username: 'Alice'
            }

            pool.query.mockResolvedValue({
                rows: [message]
            })

            const result = await createMessage(5, 10, 'Hello!')

            expect(pool.query).toHaveBeenCalledWith(
                expect.stringContaining('INSERT INTO messages'),
                [5, 10, 'Hello!']
            )

            expect(result).toEqual(message)
        })

        it('propagates database errors', async () => {
            const error = new Error('Database error')

            pool.query.mockRejectedValue(error)

            await expect(
                createMessage(5, 10, 'Hello!')
            ).rejects.toThrow('Database error')
        })
    })

    describe('getMessagesByGroupId', () => {
        it('returns all messages belonging to a group', async () => {
            const messages = [
                { id: 1, group_id: 5, content: 'First message' },
                { id: 2, group_id: 5, content: 'Second message' }
            ]

            pool.query.mockResolvedValue({
                rows: messages
            })

            const result = await getMessagesByGroupId(5)

            expect(pool.query).toHaveBeenCalledWith(
                expect.stringContaining('WHERE m.group_id = $1'),
                [5]
            )

            expect(result).toEqual(messages)
        })

        it('propagates database errors', async () => {
            const error = new Error('Failed to retrieve messages')

            pool.query.mockRejectedValue(error)

            await expect(
                getMessagesByGroupId(5)
            ).rejects.toThrow('Failed to retrieve messages')
        })
    })

    describe('getMessageById', () => {
        it('returns a message by its ID', async () => {
            const message = {
                id: 1,
                group_id: 5,
                user_id: 10,
                content: 'Hello!'
            }

            pool.query.mockResolvedValue({
                rows: [message]
            })

            const result = await getMessageById(1)

            expect(pool.query).toHaveBeenCalledWith(
                'SELECT * FROM messages WHERE id = $1',
                [1]
            )

            expect(result).toEqual(message)
        })

        it('returns undefined when the message does not exist', async () => {
            pool.query.mockResolvedValue({
                rows: []
            })

            const result = await getMessageById(999)

            expect(result).toBeUndefined()
        })
    })

    describe('updateMessage', () => {
        it('updates a message and returns the updated record', async () => {
            const updatedMessage = {
                id: 1,
                group_id: 5,
                user_id: 10,
                content: 'Updated message',
                username: 'Alice'
            }

            pool.query.mockResolvedValue({
                rows: [updatedMessage]
            })

            const result = await updateMessage(1, 'Updated message')

            expect(pool.query).toHaveBeenCalledWith(
                expect.stringContaining('UPDATE messages'),
                ['Updated message', 1]
            )

            expect(result).toEqual(updatedMessage)
        })

        it('propagates database errors', async () => {
            const error = new Error('Failed to update message')

            pool.query.mockRejectedValue(error)

            await expect(
                updateMessage(1, 'Updated message')
            ).rejects.toThrow('Failed to update message')
        })
    })

    describe('deleteMessage', () => {
        it('deletes a message and returns the deleted record', async () => {
            const deletedMessage = {
                id: 1,
                group_id: 5,
                user_id: 10,
                content: 'Hello!'
            }

            pool.query.mockResolvedValue({
                rows: [deletedMessage]
            })

            const result = await deleteMessage(1)

            expect(pool.query).toHaveBeenCalledWith(
                'DELETE FROM messages WHERE id = $1 RETURNING *',
                [1]
            )

            expect(result).toEqual(deletedMessage)
        })

        it('returns undefined when the message does not exist', async () => {
            pool.query.mockResolvedValue({
                rows: []
            })

            const result = await deleteMessage(999)

            expect(result).toBeUndefined()
        })
    })
})
