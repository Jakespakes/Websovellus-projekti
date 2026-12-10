
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Create mock functions before vi.mock is evaluated.
const mocks = vi.hoisted(() => ({
    createMessage: vi.fn(),
    getMessagesByGroupId: vi.fn(),
    getMessageById: vi.fn(),
    updateMessage: vi.fn(),
    deleteMessage: vi.fn(),
    getGroupByGroupId: vi.fn(),
    getGroupMember: vi.fn()
}))

// Mock messageModel.js
vi.mock('../../../api/models/messageModel.js', () => ({
    createMessage: mocks.createMessage,
    getMessagesByGroupId: mocks.getMessagesByGroupId,
    getMessageById: mocks.getMessageById,
    updateMessage: mocks.updateMessage,
    deleteMessage: mocks.deleteMessage
}))

// Mock groupModel.js
vi.mock('../../../api/models/groupModel.js', () => ({
    getGroupByGroupId: mocks.getGroupByGroupId,
    getGroupMember: mocks.getGroupMember
}))

import {
    sendMessage,
    getMessageByMessageId,
    getGroupMessages,
    editMessage,
    removeMessage
} from '../../../api/services/messageService.js'

describe('MessageService', () => {

    beforeEach(() => {
        vi.clearAllMocks()
    })

    // Tests for sendMessage
    describe('sendMessage', () => {

        it('should reject empty messages', async () => {
            await expect(
                sendMessage(5, 1, '   ')
            ).rejects.toMatchObject({
                message: 'Et voi lähettää tyhjää viestiä',
                status: 400
            })

            expect(mocks.getGroupMember).not.toHaveBeenCalled()
            expect(mocks.createMessage).not.toHaveBeenCalled()
        })

        it('should reject messages longer than 2000 characters', async () => {
            const content = 'a'.repeat(2001)

            await expect(
                sendMessage(5, 1, content)
            ).rejects.toMatchObject({
                message: 'Viesti on liian pitkä',
                status: 400
            })

            expect(mocks.getGroupMember).not.toHaveBeenCalled()
            expect(mocks.createMessage).not.toHaveBeenCalled()
        })

        it('should reject users who are not group members', async () => {
            mocks.getGroupMember.mockResolvedValue(null)

            await expect(
                sendMessage(5, 1, 'Hello!')
            ).rejects.toMatchObject({
                message: 'Et kuulu tähän ryhmään',
                status: 403
            })

            expect(mocks.getGroupMember).toHaveBeenCalledWith(5, 1)
            expect(mocks.createMessage).not.toHaveBeenCalled()
        })

        it('should create a message when the user is a group member', async () => {
            const member = { user_id: 1, group_id: 5 }
            const message = {
                id: 1,
                group_id: 5,
                user_id: 1,
                content: 'Hello!'
            }

            mocks.getGroupMember.mockResolvedValue(member)
            mocks.createMessage.mockResolvedValue(message)

            const result = await sendMessage(5, 1, 'Hello!')

            expect(mocks.getGroupMember).toHaveBeenCalledWith(5, 1)
            expect(mocks.createMessage).toHaveBeenCalledWith(5, 1, 'Hello!')
            expect(result).toEqual(message)
        })
    })

    // Tests for getMessageByMessageId
    describe('getMessageByMessageId', () => {

        it('should return a message when it exists', async () => {
            const message = {
                id: 1,
                group_id: 5,
                user_id: 1,
                content: 'Hello!'
            }

            mocks.getMessageById.mockResolvedValue(message)

            const result = await getMessageByMessageId(1)

            expect(mocks.getMessageById).toHaveBeenCalledWith(1)
            expect(result).toEqual(message)
        })

        it('should throw a 404 error when the message does not exist', async () => {
            mocks.getMessageById.mockResolvedValue(undefined)

            await expect(
                getMessageByMessageId(999)
            ).rejects.toMatchObject({
                message: 'Viestiä ei löytynyt',
                status: 404
            })
        })
    })

    // Tests for getGroupMessages
    describe('getGroupMessages', () => {

        it('should return group messages when the user is a member', async () => {
            const member = { user_id: 1, group_id: 5 }
            const messages = [
                { id: 1, content: 'Hello!' },
                { id: 2, content: 'How are you?' }
            ]

            mocks.getGroupMember.mockResolvedValue(member)
            mocks.getMessagesByGroupId.mockResolvedValue(messages)

            const result = await getGroupMessages(5, 1)

            expect(mocks.getGroupMember).toHaveBeenCalledWith(5, 1)
            expect(mocks.getMessagesByGroupId).toHaveBeenCalledWith(5)
            expect(result).toEqual(messages)
        })

        it('should reject users who are not group members', async () => {
            mocks.getGroupMember.mockResolvedValue(null)

            await expect(
                getGroupMessages(5, 1)
            ).rejects.toMatchObject({
                message: 'Et kuulu tähän ryhmään',
                status: 403
            })

            expect(mocks.getMessagesByGroupId).not.toHaveBeenCalled()
        })
    })

    // Tests for editMessage
    describe('editMessage', () => {

        it('should reject when the message does not exist', async () => {
            mocks.getMessageById.mockResolvedValue(undefined)

            await expect(
                editMessage(1, 1, 'Updated!')
            ).rejects.toMatchObject({
                message: 'Viestiä ei löytynyt',
                status: 404
            })

            expect(mocks.updateMessage).not.toHaveBeenCalled()
        })

        it('should reject users who do not own the message', async () => {
            const message = {
                id: 1,
                user_id: 2,
                content: 'Original message'
            }

            mocks.getMessageById.mockResolvedValue(message)

            await expect(
                editMessage(1, 1, 'Updated!')
            ).rejects.toMatchObject({
                message: 'Voit muokata vain omia viestejäsi',
                status: 403
            })

            expect(mocks.updateMessage).not.toHaveBeenCalled()
        })

        it('should update a message when the user owns it', async () => {
            const message = {
                id: 1,
                user_id: 1,
                content: 'Original message'
            }

            const updatedMessage = {
                ...message,
                content: 'Updated!'
            }

            mocks.getMessageById.mockResolvedValue(message)
            mocks.updateMessage.mockResolvedValue(updatedMessage)

            const result = await editMessage(1, 1, 'Updated!')

            expect(mocks.getMessageById).toHaveBeenCalledWith(1)
            expect(mocks.updateMessage).toHaveBeenCalledWith(1, 'Updated!')
            expect(result).toEqual(updatedMessage)
        })
    })

    // Tests for removeMessage
    describe('removeMessage', () => {

        it('should reject when the message does not exist', async () => {
            mocks.getMessageById.mockResolvedValue(undefined)

            await expect(
                removeMessage(1, 1)
            ).rejects.toMatchObject({
                message: 'Viestiä ei löytynyt',
                status: 404
            })

            expect(mocks.deleteMessage).not.toHaveBeenCalled()
        })

        it('should allow users to delete their own messages', async () => {
            const message = {
                id: 1,
                group_id: 5,
                user_id: 1,
                content: 'My message'
            }

            mocks.getMessageById.mockResolvedValue(message)
            mocks.deleteMessage.mockResolvedValue(message)

            const result = await removeMessage(1, 1)

            expect(mocks.deleteMessage).toHaveBeenCalledWith(1)
            expect(mocks.getGroupByGroupId).not.toHaveBeenCalled()
            expect(mocks.getGroupMember).not.toHaveBeenCalled()
            expect(result).toEqual(message)
        })

        it('should allow group owners to delete other users messages', async () => {
            const message = {
                id: 1,
                group_id: 5,
                user_id: 2,
                content: 'Another users message'
            }

            const group = {
                id: 5,
                owner_id: 1
            }

            mocks.getMessageById.mockResolvedValue(message)
            mocks.getGroupByGroupId.mockResolvedValue(group)
            mocks.deleteMessage.mockResolvedValue(message)

            const result = await removeMessage(1, 1)

            expect(mocks.getGroupByGroupId).toHaveBeenCalledWith(5)
            expect(mocks.deleteMessage).toHaveBeenCalledWith(1)
            expect(mocks.getGroupMember).not.toHaveBeenCalled()
            expect(result).toEqual(message)
        })

        it('should allow admins to delete other users messages', async () => {
            const message = {
                id: 1,
                group_id: 5,
                user_id: 2,
                content: 'Another users message'
            }

            const group = {
                id: 5,
                owner_id: 3
            }

            const member = {
                user_id: 1,
                group_id: 5,
                role: 'admin'
            }

            mocks.getMessageById.mockResolvedValue(message)
            mocks.getGroupByGroupId.mockResolvedValue(group)
            mocks.getGroupMember.mockResolvedValue(member)
            mocks.deleteMessage.mockResolvedValue(message)

            const result = await removeMessage(1, 1)

            expect(mocks.getGroupByGroupId).toHaveBeenCalledWith(5)
            expect(mocks.getGroupMember).toHaveBeenCalledWith(5, 1)
            expect(mocks.deleteMessage).toHaveBeenCalledWith(1)
            expect(result).toEqual(message)
        })

        it('should reject users who do not have permission to delete the message', async () => {
            const message = {
                id: 1,
                group_id: 5,
                user_id: 2,
                content: 'Another users message'
            }

            const group = {
                id: 5,
                owner_id: 3
            }

            const member = {
                user_id: 1,
                group_id: 5,
                role: 'member'
            }

            mocks.getMessageById.mockResolvedValue(message)
            mocks.getGroupByGroupId.mockResolvedValue(group)
            mocks.getGroupMember.mockResolvedValue(member)

            await expect(
                removeMessage(1, 1)
            ).rejects.toMatchObject({
                message: 'Voit poistaa vain omia viestejäsi',
                status: 403
            })

            expect(mocks.deleteMessage).not.toHaveBeenCalled()
        })
    })
})
