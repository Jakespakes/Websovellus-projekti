
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Mock the message service so we don't need a real database.
vi.mock('../../../api/services/messageService.js', () => ({
    sendMessage: vi.fn(),
    getGroupMessages: vi.fn(),
    getMessageByMessageId: vi.fn(),
    editMessage: vi.fn(),
    removeMessage: vi.fn()
}))

import {
    sendMessage,
    getGroupMessages,
    getMessageByMessageId,
    editMessage,
    removeMessage
} from '../../../api/services/messageService.js'

import {
    createMessage,
    getMessages,
    updateMessage,
    deleteMessage
} from '../../../api/controllers/MessageController.js'

// Helper function for creating mock Express request and response objects.
function createMocks() {
    const emit = vi.fn()

    const req = {
        params: {
            id: '5',
            messageId: '12'
        },
        user: {
            id: 1
        },
        body: {
            content: 'Test message'
        },
        io: {
            to: vi.fn().mockReturnValue({ emit })
        }
    }

    const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis()
    }

    const next = vi.fn()

    return { req, res, next, emit }
}

describe('MessageController', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('createMessage', () => {
        it('creates a message and emits a Socket.io event', async () => {
            const { req, res, next, emit } = createMocks()

            const userMessage = {
                id: 12,
                group_id: 5,
                user_id: 1,
                content: 'Test message'
            }

            sendMessage.mockResolvedValue(userMessage)

            await createMessage(req, res, next)

            expect(sendMessage).toHaveBeenCalledWith(
                '5',
                1,
                'Test message'
            )

            expect(req.io.to).toHaveBeenCalledWith('group-5')
            expect(emit).toHaveBeenCalledWith('new-message', userMessage)

            expect(res.status).toHaveBeenCalledWith(201)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Viesti lähetetty',
                data: userMessage
            })

            expect(next).not.toHaveBeenCalled()
        })

        it('passes service errors to next', async () => {
            const { req, res, next, emit } = createMocks()
            const error = new Error('Failed to send message')

            sendMessage.mockRejectedValue(error)

            await createMessage(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
            expect(res.status).not.toHaveBeenCalled()
            expect(emit).not.toHaveBeenCalled()
        })
    })

    describe('getMessages', () => {
        it('returns the messages belonging to a group', async () => {
            const { req, res, next } = createMocks()

            const messages = [
                { id: 1, content: 'First message' },
                { id: 2, content: 'Second message' }
            ]

            getGroupMessages.mockResolvedValue(messages)

            await getMessages(req, res, next)

            expect(getGroupMessages).toHaveBeenCalledWith('5', 1)
            expect(res.json).toHaveBeenCalledWith(messages)
            expect(next).not.toHaveBeenCalled()
        })

        it('passes service errors to next', async () => {
            const { req, res, next } = createMocks()
            const error = new Error('Failed to get messages')

            getGroupMessages.mockRejectedValue(error)

            await getMessages(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
            expect(res.json).not.toHaveBeenCalled()
        })
    })

    describe('updateMessage', () => {
        it('updates a message and emits a Socket.io event', async () => {
            const { req, res, next, emit } = createMocks()

            const updatedMessage = {
                id: 12,
                group_id: 5,
                user_id: 1,
                content: 'Updated message'
            }

            editMessage.mockResolvedValue(updatedMessage)

            await updateMessage(req, res, next)

            expect(editMessage).toHaveBeenCalledWith(
                '12',
                1,
                'Test message'
            )

            expect(req.io.to).toHaveBeenCalledWith('group-5')
            expect(emit).toHaveBeenCalledWith(
                'message-updated',
                updatedMessage
            )

            expect(res.status).toHaveBeenCalledWith(200)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Viesti päivitetty',
                data: updatedMessage
            })

            expect(next).not.toHaveBeenCalled()
        })

        it('passes service errors to next', async () => {
            const { req, res, next, emit } = createMocks()
            const error = new Error('Failed to update message')

            editMessage.mockRejectedValue(error)

            await updateMessage(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
            expect(res.status).not.toHaveBeenCalled()
            expect(emit).not.toHaveBeenCalled()
        })
    })

    describe('deleteMessage', () => {
        it('deletes a message and emits a Socket.io event', async () => {
            const { req, res, next, emit } = createMocks()

            const message = {
                id: 12,
                group_id: 5,
                user_id: 1,
                content: 'Test message'
            }

            getMessageByMessageId.mockResolvedValue(message)
            removeMessage.mockResolvedValue(message)

            await deleteMessage(req, res, next)

            expect(getMessageByMessageId).toHaveBeenCalledWith('12')
            expect(removeMessage).toHaveBeenCalledWith('12', 1)

            expect(req.io.to).toHaveBeenCalledWith('group-5')
            expect(emit).toHaveBeenCalledWith('message-deleted', '12')

            expect(res.status).toHaveBeenCalledWith(200)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Viesti poistettu'
            })

            expect(next).not.toHaveBeenCalled()
        })

        it('passes service errors to next', async () => {
            const { req, res, next, emit } = createMocks()
            const error = new Error('Failed to delete message')

            getMessageByMessageId.mockResolvedValue({
                id: 12,
                group_id: 5
            })

            removeMessage.mockRejectedValue(error)

            await deleteMessage(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
            expect(res.status).not.toHaveBeenCalled()
            expect(emit).not.toHaveBeenCalled()
        })
    })
})
