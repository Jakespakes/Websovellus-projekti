
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
    sendMessage,
    getMessageByMessageId,
    getGroupMessages,
    editMessage,
    removeMessage
} from '../../../api/services/messageService.js'

import {
    createMessage,
    getMessagesByGroupId,
    getMessageById,
    updateMessage,
    deleteMessage
} from '../../../api/models/messageModel.js'

import {
    getGroupByGroupId,
    getGroupMember
} from '../../../api/models/groupModel.js'

// Mock the database models so we only test the service logic.
vi.mock('../../../api/models/messageModel.js', () => ({
    createMessage: vi.fn(),
    getMessagesByGroupId: vi.fn(),
    getMessageById: vi.fn(),
    updateMessage: vi.fn(),
    deleteMessage: vi.fn()
}))

vi.mock('../../../api/models/groupModel.js', () => ({
    getGroupByGroupId: vi.fn(),
    getGroupMember: vi.fn()
}))

beforeEach(() => {
    // Clear previous calls and mock results before every test.
    vi.clearAllMocks()
})

describe('MessageService - sendMessage', () => {
    it('Rejects an empty message', async () => {
        await expect(sendMessage(1, 1, '   ')).rejects.toMatchObject({
            message: 'Et voi lähettää tyhjää viestiä',
            status: 400
        })

        expect(getGroupMember).not.toHaveBeenCalled()
        expect(createMessage).not.toHaveBeenCalled()
    })

    it('Rejects a message that is too long', async () => {
        const content = 'a'.repeat(2001)

        await expect(sendMessage(1, 1, content)).rejects.toMatchObject({
            message: 'Viesti on liian pitkä',
            status: 400
        })

        expect(getGroupMember).not.toHaveBeenCalled()
        expect(createMessage).not.toHaveBeenCalled()
    })

    it('Rejects a user who is not a group member', async () => {
        getGroupMember.mockResolvedValue(null)

        await expect(sendMessage(1, 1, 'Hello')).rejects.toMatchObject({
            message: 'Et kuulu tähän ryhmään',
            status: 403
        })

        expect(createMessage).not.toHaveBeenCalled()
    })

    it('Creates a message when the user is a group member', async () => {
        const message = { id: 1, content: 'Hello' }

        getGroupMember.mockResolvedValue({ role: 'member' })
        createMessage.mockResolvedValue(message)

        await expect(sendMessage(1, 1, 'Hello')).resolves.toEqual(message)

        expect(getGroupMember).toHaveBeenCalledWith(1, 1)
        expect(createMessage).toHaveBeenCalledWith(1, 1, 'Hello')
    })
})

describe('MessageService - getMessageByMessageId', () => {
    it('Rejects when the message does not exist', async () => {
        getMessageById.mockResolvedValue(null)

        await expect(getMessageByMessageId(1)).rejects.toMatchObject({
            message: 'Viestiä ei löytynyt',
            status: 404
        })
    })

    it('Returns the requested message', async () => {
        const message = { id: 1, content: 'Hello' }
        getMessageById.mockResolvedValue(message)

        await expect(getMessageByMessageId(1)).resolves.toEqual(message)
        expect(getMessageById).toHaveBeenCalledWith(1)
    })
})

describe('MessageService - getGroupMessages', () => {
    it('Rejects a user who is not a group member', async () => {
        getGroupMember.mockResolvedValue(null)

        await expect(getGroupMessages(1, 1)).rejects.toMatchObject({
            message: 'Et kuulu tähän ryhmään',
            status: 403
        })

        expect(getMessagesByGroupId).not.toHaveBeenCalled()
    })

    it('Returns messages when the user is a group member', async () => {
        const messages = [{ id: 1, content: 'Hello' }]

        getGroupMember.mockResolvedValue({ role: 'member' })
        getMessagesByGroupId.mockResolvedValue(messages)

        await expect(getGroupMessages(1, 1)).resolves.toEqual(messages)

        expect(getGroupMember).toHaveBeenCalledWith(1, 1)
        expect(getMessagesByGroupId).toHaveBeenCalledWith(1)
    })
})

describe('MessageService - editMessage', () => {
    it('Rejects when the message does not exist', async () => {
        getMessageById.mockResolvedValue(null)

        await expect(editMessage(1, 1, 'Updated')).rejects.toMatchObject({
            message: 'Viestiä ei löytynyt',
            status: 404
        })

        expect(updateMessage).not.toHaveBeenCalled()
    })

    it('Rejects a user who does not own the message', async () => {
        getMessageById.mockResolvedValue({ id: 1, user_id: 2 })

        await expect(editMessage(1, 1, 'Updated')).rejects.toMatchObject({
            message: 'Voit muokata vain omia viestejäsi',
            status: 403
        })

        expect(updateMessage).not.toHaveBeenCalled()
    })

    it('Updates a message when the user owns it', async () => {
        const updatedMessage = { id: 1, user_id: 1, content: 'Updated' }

        getMessageById.mockResolvedValue({ id: 1, user_id: 1 })
        updateMessage.mockResolvedValue(updatedMessage)

        await expect(editMessage(1, 1, 'Updated')).resolves.toEqual(updatedMessage)

        expect(updateMessage).toHaveBeenCalledWith(1, 'Updated')
    })
})

describe('MessageService - removeMessage', () => {
    it('Rejects when the message does not exist', async () => {
        getMessageById.mockResolvedValue(null)

        await expect(removeMessage(1, 1)).rejects.toMatchObject({
            message: 'Viestiä ei löytynyt',
            status: 404
        })

        expect(deleteMessage).not.toHaveBeenCalled()
    })

    it('Allows a user to delete their own message', async () => {
        const deletedMessage = { id: 1, user_id: 1 }

        getMessageById.mockResolvedValue({ id: 1, user_id: 1 })
        deleteMessage.mockResolvedValue(deletedMessage)

        await expect(removeMessage(1, 1)).resolves.toEqual(deletedMessage)

        expect(deleteMessage).toHaveBeenCalledWith(1)
        expect(getGroupByGroupId).not.toHaveBeenCalled()
    })

    it('Allows the group owner to delete another users message', async () => {
        const deletedMessage = { id: 1, user_id: 2 }

        getMessageById.mockResolvedValue({
            id: 1,
            user_id: 2,
            group_id: 10
        })
        getGroupByGroupId.mockResolvedValue({ owner_id: 1 })
        deleteMessage.mockResolvedValue(deletedMessage)

        await expect(removeMessage(1, 1)).resolves.toEqual(deletedMessage)

        expect(getGroupByGroupId).toHaveBeenCalledWith(10)
        expect(deleteMessage).toHaveBeenCalledWith(1)
    })

    it('Allows an admin to delete another users message', async () => {
        const deletedMessage = { id: 1, user_id: 2 }

        getMessageById.mockResolvedValue({
            id: 1,
            user_id: 2,
            group_id: 10
        })
        getGroupByGroupId.mockResolvedValue({ owner_id: 3 })
        getGroupMember.mockResolvedValue({ role: 'admin' })
        deleteMessage.mockResolvedValue(deletedMessage)

        await expect(removeMessage(1, 1)).resolves.toEqual(deletedMessage)

        expect(getGroupMember).toHaveBeenCalledWith(10, 1)
        expect(deleteMessage).toHaveBeenCalledWith(1)
    })

    it('Rejects a user who is neither the owner, admin nor message author', async () => {
        getMessageById.mockResolvedValue({
            id: 1,
            user_id: 2,
            group_id: 10
        })
        getGroupByGroupId.mockResolvedValue({ owner_id: 3 })
        getGroupMember.mockResolvedValue({ role: 'member' })

        await expect(removeMessage(1, 1)).rejects.toMatchObject({
            message: 'Voit poistaa vain omia viestejäsi',
            status: 403
        })

        expect(deleteMessage).not.toHaveBeenCalled()
    })
})
