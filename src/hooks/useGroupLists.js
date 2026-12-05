import { useState, useEffect } from 'react'
import axios from 'axios';

export default function useGroupLists(groupId) {
    const [movieLists, setMovieLists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    // Controls whether the create-list form is visible.
    const [showListForm, setShowListForm] = useState(false);
    // Stores the values typed into the new-list form.
    const [newListName, setNewListName] = useState('')
    const [newListDescription, setNewListDescription] = useState('')

    useEffect(() => {
        loadLists();
    }, [groupId]);

    async function loadLists() {
        try {
            setLoading(true);
            setError(null);
            const response = await axios.get(`/api/groups/${groupId}/lists`, {
                withCredentials: true
            });
            setMovieLists(response.data);
        } catch (error) {
            console.error('Elokuvalistojen haussa tapahtui virhe', error);
            setError(error.response?.data?.error?.message || error.message);
        } finally {
            setLoading(false);
        }
    }

    // Creates a new movie list for this group.
    async function createList() {
        try {
            setLoading(true);
            setError(null);
            await axios.post(`/api/groups/${groupId}/lists`, {
                name: newListName,
                description: newListDescription,
                isPublic: true
            }, {
                withCredentials: true
            });
            // Reset the form after successful creation.
            setNewListName('');
            setNewListDescription('');
            setShowListForm(false);
            await loadLists();
        } catch (error) {
            console.error('Elokuvalistan luonnissatapahtui virhe', error);
            setError(error.response?.data?.error?.message || error.message);
        } finally {
            setLoading(false);
        }
    }

    async function updateList(listId, name, description) {
        await axios.patch(`/api/groups/${groupId}/lists/${listId}`,
            {
                name,
                description,
                isPublic: true
            },
            {
                withCredentials: true
            }
        );
        await loadLists();
    }

    async function deleteList(listId) {
        await axios.delete(`/api/groups/${groupId}/lists/${listId}`,
            {
                withCredentials: true
            }
        );
        await loadLists();
    }


    return {
        movieLists,
        loading,
        error,
        showListForm,
        setShowListForm,
        newListName,
        setNewListName,
        newListDescription,
        setNewListDescription,
        createList,
        updateList,
        deleteList,
        reloadLists: loadLists
    };
}