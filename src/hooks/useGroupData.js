import { useState, useEffect } from 'react'
import axios from 'axios';

export default function useGroupData(groupId) {

    const [group, setGroup] = useState(null)
    const [savingGroup, setSavingGroup] = useState(false)
    const [groupSettingsMessage, setGroupSettingsMessage] = useState('') 
    const [deleting, setDeleting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadGroup();
    }, [groupId]);

    async function loadGroup() {
        try {
            setLoading(true);
            setError(null);
            const response = await axios.get(`/api/groups/${groupId}`, {
                withCredentials: true
            });
            setGroup(response.data);

        } catch (error) {
            console.error('Ryhmän haussa tapahtui virhe', error);
            setError(error.response?.data?.error?.message || error.message);
        } finally {
            setLoading(false);
        }
    }

    async function updateGroup(name, description) {

        try {
            setSavingGroup(true);
            setGroupSettingsMessage('')
            const response =await axios.patch(`/api/groups/${groupId}`,
                    {name, description},
                    {
                        withCredentials: true
                    }
                );

            await loadGroup();
            setGroupSettingsMessage('Ryhmän tiedot päivitetty onnistuneesti!')

        } catch (error) {
            setGroupSettingsMessage('Ryhmän tietojen päivityksessä tapahtui virhe.')
            throw new Error(error.response?.data?.error?.message || error.message);
        } finally {
            setSavingGroup(false);
        }
    }

    async function deleteGroup() {

        try {
            setDeleting(true);
            const response = await axios.delete(`/api/groups/${groupId}`,
                    {
                        withCredentials: true
                    }
                );
            setGroup(null);
            return response.data;

        } catch (error) {
            throw new Error(error.response?.data?.error?.message || error.message);

        } finally {
            setDeleting(false);
        }
    }

    async function transferOwnership(newOwnerId) {
        try {
            await axios.patch(`/api/groups/${groupId}/owner`,
                {
                    newOwnerId
                },
                {
                    withCredentials: true
                }
            );
            await loadGroup();

        } catch (error) {
            throw new Error(error.response?.data?.message || error.message);
        }
    }

    return {
        group, 
        loading, 
        error, 
        savingGroup, 
        deleting,
        groupSettingsMessage, 
        reloadGroup:loadGroup, 
        updateGroup, 
        deleteGroup,
        transferOwnership
    };
}