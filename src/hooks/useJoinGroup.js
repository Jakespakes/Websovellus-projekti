import { useState } from 'react';
import axios from 'axios';

export default function useJoinGroup(groupId) {

    const [sendingJoinRequest, setSendingJoinRequest] = useState(false)
    const [joinRequestFeedback, setJoinRequestFeedback] = useState('')
    const [requestSent, setRequestSent] = useState(false);
    const [error, setError] = useState('');

    async function sendJoinRequest() {

        try {

            setSendingJoinRequest(true);
            setJoinRequestFeedback('');
            setError('');
            
            const response = await axios.post(`/api/groups/${groupId}/join-request`, {},
                    {
                        withCredentials: true
                    }
                );

            setJoinRequestFeedback(response.data.message || 'Liittymispyyntö lähetetty');
            setRequestSent(true);

        } catch (error) {
            setError(error.response?.data?.error?.message || error.message);

        } finally {
            setSendingJoinRequest(false);
        }
    }

    return {
        sendingJoinRequest,
        joinRequestFeedback,
        requestSent,
        error,
        sendJoinRequest
    };
}
