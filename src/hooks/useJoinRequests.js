import { useState, useEffect } from 'react'
import axios from 'axios';

export default function useJoinRequests(groupId) {

    const [joinRequests, setJoinRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [processingRequestID, setProcessingRequestID] = useState(null)
    const [joinManagementMessage, setJoinManagementMessage] = useState('')

    useEffect(() => {
        loadJoinRequests();
    }, [groupId]);

    async function loadJoinRequests() {
        try {
            setLoading(true);
            setError(null);

            const response = await axios.get(`/api/groups/${groupId}/join-requests`,
                    {
                        withCredentials: true
                    }
                );
            setJoinRequests(response.data);

        } catch (error) {
            console.error('Liittymispyyntöjen haku epäonnistui:',error);
            setError(error.response?.data?.error?.message ||error.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleJoinRequest(requestId, status) {

        setProcessingRequestID(requestId);
        setJoinManagementMessage('');
        setError(null);
        
        try {
            const response = await axios.patch(`/api/groups/${groupId}/join-requests/${requestId}`,
                    {
                        status
                    },
                    {
                        withCredentials: true
                    }
                );

            setJoinRequests(previous => previous.filter(request => request.id !== requestId));
            setJoinManagementMessage(status === 'approved' ? 'Liittymispyyntö hyväksytty' : 'Liittymispyyntö hylätty');
            return response.data;

        } catch (error) {
            console.error('Liittymispyyntöjen käsittely epäonnistui:',error);
            setError(error.response?.data?.error?.message ||error.message);

        } finally {
            setProcessingRequestID(null);
        }
    }

    async function approveRequest(requestId) {

        return await handleJoinRequest(requestId, 'approved');
    }

    async function rejectRequest(requestId) {

        return await handleJoinRequest(requestId, 'rejected');
    }

    return {
        joinRequests,
        loading,
        error,
        processingRequestID,
        joinManagementMessage,
        approveRequest,
        rejectRequest,
        reloadJoinRequests: loadJoinRequests
    };
}