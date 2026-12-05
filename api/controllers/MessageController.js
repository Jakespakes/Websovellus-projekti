import { sendMessage, getGroupMessages, getMessageByMessageId, editMessage, removeMessage } from "../services/messageService.js";

export async function createMessage(req, res, next){
    
    try {
        const userMessage = await sendMessage(req.params.id, req.user.id, req.body.content);
        //Socket.io käyttöönotto alla
        req.io.to(`group-${req.params.id}`).emit('new-message', userMessage);
        res.status(201).json({message: 'Viesti lähetetty', data: userMessage});
    } catch (error){
        next(error);
    }
}

export async function getMessages(req, res, next){

    try {
        const messages = await getGroupMessages(req.params.id, req.user.id);
        res.json(messages);
    } catch (error){
        next(error);
    }
}

export async function updateMessage(req, res, next){

    try {
        const userMessage = await editMessage(req.params.messageId, req.user.id, req.body.content);
        req.io.to(`group-${userMessage.group_id}`).emit('message-updated', userMessage);
        res.status(200).json({message: 'Viesti päivitetty', data: userMessage});
    } catch (error){
        next(error);
    }
}

export async function deleteMessage(req, res, next){

    try {
        const message = await getMessageByMessageId(req.params.messageId);
        await removeMessage(req.params.messageId, req.user.id);
         req.io.to(`group-${message.group_id}`).emit('message-deleted', req.params.messageId);
        res.status(200).json({message: 'Viesti poistettu'});
    } catch (error){
        next(error);
    }
}

