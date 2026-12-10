import { useState, useEffect } from 'react'
import axios from 'axios';

export default function useGroupMembers(groupId) {

    const [members, setMembers] = useState([])
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadMembers();
    }, [groupId]);

    async function loadMembers() {

        try {
            setLoading(true);
            setError(null);

            const response = await axios.get(`/api/groups/${groupId}/members`,
                    {
                        withCredentials: true
                    }
                );
            setMembers(response.data);

        } catch (error) {
            console.error('Jäsenten haussa tapahtui virhe', error);
            setError(error.response?.data?.error?.message || error.message);
        } finally {
            setLoading(false);
        }
    }

    function isGroupMember(userId) {
        return members.some(member =>member.user_id === userId);
    }

    async function removeMember(userId) {

        try {
            await axios.delete(`/api/groups/${groupId}/members/${userId}`,
                {
                    withCredentials: true
                }
            );
            await loadMembers();
        } catch (error) {
            console.error('Jäsenten poistossa tapahtui virhe:',error);
            throw error;
        }
    }

    async function updateMemberRole(userId, role) {

        try {
            await axios.patch(`/api/groups/${groupId}/members/${userId}`,
                {
                    role
                },
                {
                    withCredentials: true
                }
            );
            await loadMembers();
        } catch (error) {
            console.error('Roolin muuttamisessa tapahtui virhe:', error);
            throw error;
        }
    }

    async function leaveGroup(userId) {

        try {
            await axios.delete(`/api/groups/${groupId}/members/${userId}`,
            {
                withCredentials: true
            }
            );
        } catch (error) {
            console.error('Ryhmästä poistuminen epäonnistui', error);
            throw error;
            }
        }

    return {
        members,
        loading,
        error,
        isGroupMember,
        reloadMembers:loadMembers,
        removeMember,
        updateMemberRole,
        leaveGroup
    };
}

