import { useState, useEffect } from 'react';
import axios from 'axios';
import socket from './useSocket';

export default function useGroupMessages(groupId) {
    
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadMessages();
        socket.emit('join-group', groupId);
        socket.on('new-message', message => {
            setMessages(current=> [...current, message]);
        });
        socket.on('message-deleted', messageId => {
            setMessages(current => current.filter( message => message.id !== Number(messageId)));
        });
        socket.on('message-updated', updatedMessage => {
        setMessages(current => current.map(message => message.id === updatedMessage.id ? { ...message, ...updatedMessage } : message));
        });
        return () => {
            socket.off('new-message');
            socket.off('message-deleted');
            socket.off('message-updated');
        };
    }, [groupId]);

    async function loadMessages() {

        try {
            setLoading(true);
            setError(null);
            const response = await axios.get(`/api/groups/${groupId}/messages`,
                    {
                        withCredentials: true
                    }
                );
            setMessages(response.data);
        }catch (error) {
            setError(error.response?.data?.error?.message || error.message);
        }finally {
            setLoading(false);
            }
        }

    async function createMessage(content) {
        await axios.post(`/api/groups/${groupId}/messages`,
                {
                    content
                },
                {
                    withCredentials: true
                }
            );
        }

    async function deleteMessage(messageId) {
        try {
            await axios.delete(`/api/groups/${groupId}/messages/${messageId}`,
            {
                withCredentials: true
            }
        );
        } catch (error) {
            console.error('Viestin poistaminen epäonnistui:', error);
            throw error;
        }   
    }

    async function updateMessage(messageId, content) {
        try {
            await axios.patch(`/api/groups/${groupId}/messages/${messageId}`,
                {
                    content
                },
                {
                    withCredentials:
                        true
                }
            );

        } catch (error) {
            console.error('Viestin muokkaus epäonnistui:', error);
            throw error;
        }
    }

    return {messages, loading, error, createMessage, deleteMessage, updateMessage, reloadMessages:loadMessages};
}