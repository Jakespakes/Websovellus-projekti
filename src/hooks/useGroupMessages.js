import { useState, useEffect } from 'react';
import axios from 'axios';
import socket from './useSocket';

export default function useGroupMessages(groupId) {
    
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Haetaan keskustelun aikaisemmat viestit
        loadMessages();

        // Ilmoitetaan backendille, että käyttäjä haluaa liittyä tämän ryhmän keskusteluhuoneeseen.
        // Backend vastaanottaa 'join-group'-tapahtuman ja lisää socket-yhteyden oikeaan huoneeseen.
        socket.emit('join-group', groupId);

        // ==========================================
        // UUDEN VIESTIN VASTAANOTTAMINEN
        // ==========================================

        // Kuunnellaan backendin lähettämää 'new-message'-tapahtumaa.
        // Kun joku lähettää ryhmään uuden viestin, backend lähettää viestin kaikille huoneeseen liittyneille.
        // Päivitetään Reactin messages-state lisäämällä uusi viesti aikaisempien viestien perään.
        socket.on('new-message', message => {
            setMessages(current=> [...current, message]);
        });

        // ==========================================
        // VIESTIN POISTAMINEN
        // ==========================================

        // Kuunnellaan 'message-deleted'-tapahtumaa.
        // Backend lähettää poistettavan viestin tunnuksen.
        // Reactin messages-statesta poistetaan viesti, jonka ID vastaa backendin lähettämää tunnusta.
        socket.on('message-deleted', messageId => {
            setMessages(current => current.filter( message => message.id !== Number(messageId)));
        });

        // ==========================================
        // VIESTIN MUOKKAAMINEN
        // ==========================================

        // Kuunnellaan 'message-updated'-tapahtumaa.
        // Backend lähettää päivitetyn viestiobjektin.
        // Etsitään messages-statesta oikea viesti sen ID:n perusteella ja päivitetään sen tiedot.
        // ...message säilyttää vanhat tiedot, kuten usernamen, jos niitä ei ole mukana päivitetyssä viestiobjektissa.
        socket.on('message-updated', updatedMessage => {
        setMessages(current => current.map(message => message.id === updatedMessage.id ? { ...message, ...updatedMessage } : message));
        });

        // ==========================================
        // KUUNTELIJOIDEN SIIVOAMINEN
        // ==========================================

        // Kun komponentti poistuu käytöstä tai groupId muuttuu, poistetaan tähän hookkiin liittyvät tapahtumakuuntelijat.
        // Näin vältetään tilanne, jossa sama tapahtuma käsitellään useita kertoja.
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