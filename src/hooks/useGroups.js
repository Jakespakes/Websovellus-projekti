import { useState, useEffect } from 'react';
import axios from 'axios';

export default function useGroups() {

    const [groups, setGroups] = useState([]);
    const [myGroups, setMyGroups] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadGroups();
    }, []);

    async function loadGroups(search = '') {
        try {
            setLoading(true);
            setError(null);

            const groupsUrl = search.trim()
                ? `/api/groups?search=${encodeURIComponent(search)}`
                : '/api/groups';

            const [groupsResponse, myGroupsResponse] =
                await Promise.all([axios.get(groupsUrl, {
                        withCredentials: true
                    }),
                    axios.get('/api/groups/my-groups', {
                        withCredentials: true
                    })
                ]);

            setGroups(groupsResponse.data);
            setMyGroups(myGroupsResponse.data);

        } catch (error) {

            console.error('Ryhmien haku epäonnistui:', error);

            setError(
                error.response?.data?.error ||
                error.response?.data?.message ||
                error.message
            );

        } finally {

            setLoading(false);
        }
    }

    async function searchGroups(searchTerm) {
        await loadGroups(searchTerm);
    }

    return {
        groups,
        myGroups,
        loading,
        error,
        searchGroups,
        reloadGroups: loadGroups
    };
}