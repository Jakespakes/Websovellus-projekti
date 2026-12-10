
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

    // Tests for createMessage
    describe('createMessage', () => {

        it('should create a message and return it', async () => {
            const message = {
                id: 1,
                group_id: 5,
                user_id: 1,
                content: 'Hello everyone!',
                username: 'testuser'
            }

            mocks.pool.query.mockResolvedValue({
                rows: [message]
            })

            const result = await createMessage(5, 1, 'Hello everyone!')

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('INSERT INTO messages'),
                [5, 1, 'Hello everyone!']
            )

            expect(result).toEqual(message)
        })

        it('should return undefined when no message is created', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await createMessage(5, 1, 'Hello!')

            expect(result).toBeUndefined()
        })
    })

    // Tests for getMessagesByGroupId
    describe('getMessagesByGroupId', () => {

        it('should return all messages belonging to a group', async () => {
            const messages = [
                {
                    id: 1,
                    content: 'Hello!',
                    user_id: 1,
                    username: 'testuser'
                },
                {
                    id: 2,
                    content: 'How are you?',
                    user_id: 2,
                    username: 'anotheruser'
                }
            ]

            mocks.pool.query.mockResolvedValue({
                rows: messages
            })

            const result = await getMessagesByGroupId(5)

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('WHERE m.group_id = $1'),
                [5]
            )

            expect(result).toEqual(messages)
        })

        it('should return an empty array when the group has no messages', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await getMessagesByGroupId(5)

            expect(result).toEqual([])
        })
    })

    // Tests for getMessageById
    describe('getMessageById', () => {

        it('should return a message by its ID', async () => {
            const message = {
                id: 1,
                group_id: 5,
                user_id: 1,
                content: 'Hello!'
            }

            mocks.pool.query.mockResolvedValue({
                rows: [message]
            })

            const result = await getMessageById(1)

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('SELECT * FROM messages'),
                [1]
            )

            expect(result).toEqual(message)
        })

        it('should return undefined when the message does not exist', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await getMessageById(999)

            expect(result).toBeUndefined()
        })
    })

    // Tests for updateMessage
    describe('updateMessage', () => {

        it('should update a message and return the updated message', async () => {
            const updatedMessage = {
                id: 1,
                group_id: 5,
                user_id: 1,
                content: 'Updated message!',
                username: 'testuser'
            }

            mocks.pool.query.mockResolvedValue({
                rows: [updatedMessage]
            })

            const result = await updateMessage(1, 'Updated message!')

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('UPDATE messages'),
                ['Updated message!', 1]
            )

            expect(result).toEqual(updatedMessage)
        })

        it('should return undefined when the message does not exist', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await updateMessage(999, 'Updated message!')

            expect(result).toBeUndefined()
        })
    })

    // Tests for deleteMessage
    describe('deleteMessage', () => {

        it('should delete a message and return the deleted message', async () => {
            const deletedMessage = {
                id: 1,
                group_id: 5,
                user_id: 1,
                content: 'Message to delete'
            }

            mocks.pool.query.mockResolvedValue({
                rows: [deletedMessage]
            })

            const result = await deleteMessage(1)

            expect(mocks.pool.query).toHaveBeenCalledWith(
                expect.stringContaining('DELETE FROM messages'),
                [1]
            )

            expect(result).toEqual(deletedMessage)
        })

        it('should return undefined when the message does not exist', async () => {
            mocks.pool.query.mockResolvedValue({
                rows: []
            })

            const result = await deleteMessage(999)

            expect(result).toBeUndefined()
        })
    })
})
