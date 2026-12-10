
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Create mock functions before vi.mock is evaluated.
const mocks = vi.hoisted(() => ({
    sendMessage: vi.fn(),
    getGroupMessages: vi.fn(),
    getMessageByMessageId: vi.fn(),
    editMessage: vi.fn(),
    removeMessage: vi.fn()
}))

// Replace the actual service functions with our mock functions.
vi.mock('../../../api/services/messageService.js', () => mocks)

import {
    createMessage,
    getMessages,
    updateMessage,
    deleteMessage
} from '../../../api/controllers/MessageController.js'

describe('MessageController', () => {

    beforeEach(() => {
        vi.clearAllMocks()
    })

    // Tests for createMessage
    describe('createMessage', () => {

        it('should create a message and return status 201', async () => {
            const userMessage = {
                id: 1,
                group_id: 5,
                user_id: 1,
                content: 'Hello everyone!'
            }

            const req = {
                params: { id: 5 },
                user: { id: 1 },
                body: { content: 'Hello everyone!' },
                io: {
                    to: vi.fn().mockReturnValue({
                        emit: vi.fn()
                    })
                }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.sendMessage.mockResolvedValue(userMessage)

            await createMessage(req, res, next)

            expect(mocks.sendMessage).toHaveBeenCalledWith(
                5,
                1,
                'Hello everyone!'
            )

            expect(req.io.to).toHaveBeenCalledWith('group-5')
            expect(req.io.to().emit).toHaveBeenCalledWith(
                'new-message',
                userMessage
            )

            expect(res.status).toHaveBeenCalledWith(201)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Viesti lähetetty',
                data: userMessage
            })

            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to send message')

            const req = {
                params: { id: 5 },
                user: { id: 1 },
                body: { content: 'Hello!' }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.sendMessage.mockRejectedValue(error)

            await createMessage(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    // Tests for getMessages
    describe('getMessages', () => {

        it('should return all messages from a group', async () => {
            const messages = [
                {
                    id: 1,
                    group_id: 5,
                    content: 'Hello!'
                },
                {
                    id: 2,
                    group_id: 5,
                    content: 'How are you?'
                }
            ]

            const req = {
                params: { id: 5 },
                user: { id: 1 }
            }

            const res = {
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.getGroupMessages.mockResolvedValue(messages)

            await getMessages(req, res, next)

            expect(mocks.getGroupMessages).toHaveBeenCalledWith(5, 1)
            expect(res.json).toHaveBeenCalledWith(messages)
            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to retrieve messages')

            const req = {
                params: { id: 5 },
                user: { id: 1 }
            }

            const res = {
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.getGroupMessages.mockRejectedValue(error)

            await getMessages(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    // Tests for updateMessage
    describe('updateMessage', () => {

        it('should update a message and return status 200', async () => {
            const userMessage = {
                id: 1,
                group_id: 5,
                user_id: 1,
                content: 'Updated message!'
            }

            const req = {
                params: { messageId: 1 },
                user: { id: 1 },
                body: { content: 'Updated message!' },
                io: {
                    to: vi.fn().mockReturnValue({
                        emit: vi.fn()
                    })
                }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.editMessage.mockResolvedValue(userMessage)

            await updateMessage(req, res, next)

            expect(mocks.editMessage).toHaveBeenCalledWith(
                1,
                1,
                'Updated message!'
            )

            expect(req.io.to).toHaveBeenCalledWith('group-5')
            expect(req.io.to().emit).toHaveBeenCalledWith(
                'message-updated',
                userMessage
            )

            expect(res.status).toHaveBeenCalledWith(200)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Viesti päivitetty',
                data: userMessage
            })

            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to update message')

            const req = {
                params: { messageId: 1 },
                user: { id: 1 },
                body: { content: 'Updated message!' }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.editMessage.mockRejectedValue(error)

            await updateMessage(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })

    // Tests for deleteMessage
    describe('deleteMessage', () => {

        it('should delete a message and return status 200', async () => {
            const message = {
                id: 1,
                group_id: 5,
                user_id: 1,
                content: 'Message to delete'
            }

            const req = {
                params: { messageId: 1 },
                user: { id: 1 },
                io: {
                    to: vi.fn().mockReturnValue({
                        emit: vi.fn()
                    })
                }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.getMessageByMessageId.mockResolvedValue(message)
            mocks.removeMessage.mockResolvedValue(undefined)

            await deleteMessage(req, res, next)

            expect(mocks.getMessageByMessageId).toHaveBeenCalledWith(1)
            expect(mocks.removeMessage).toHaveBeenCalledWith(1, 1)

            expect(req.io.to).toHaveBeenCalledWith('group-5')
            expect(req.io.to().emit).toHaveBeenCalledWith(
                'message-deleted',
                1
            )

            expect(res.status).toHaveBeenCalledWith(200)
            expect(res.json).toHaveBeenCalledWith({
                message: 'Viesti poistettu'
            })

            expect(next).not.toHaveBeenCalled()
        })

        it('should forward service errors to next', async () => {
            const error = new Error('Failed to delete message')

            const req = {
                params: { messageId: 1 },
                user: { id: 1 },
                io: {
                    to: vi.fn().mockReturnValue({
                        emit: vi.fn()
                    })
                }
            }

            const res = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn()
            }

            const next = vi.fn()

            mocks.getMessageByMessageId.mockRejectedValue(error)

            await deleteMessage(req, res, next)

            expect(next).toHaveBeenCalledWith(error)
        })
    })
})
