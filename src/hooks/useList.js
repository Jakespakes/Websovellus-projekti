import axios from 'axios';
import { useState, useEffect } from 'react';

const useLists = () => {
    const [lists, setLists] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchLists = async () => {
            try {
                const { data } = await axios.get(`/api/lists/`);
                
                setLists([
                    ...(data.personalLists),
                    ...(data.groupLists)
                ]);

                setError(null);
            } catch (err) {
                setError(err);
            }
        };

        fetchLists();
    }, []);

    async function reloadLists() {
        const { data } = await axios.get('/api/lists/',
    {
      withCredentials: true
    }
    );

    setLists([
        ...data.personalLists,
        ...data.groupLists
    ]);
    }

    async function deleteList(listId) {
        await axios.delete(`/api/lists/${listId}`,
            {
            withCredentials: true
            }
        );
        await reloadLists();
    }

    async function updateList(listId, name, description, isPublic) {
        await axios.patch(`/api/lists/${listId}`,
            {
            name,
            description,
            isPublic
            },
            {
            withCredentials: true
            }
        );

        await reloadLists();
        }


    return { lists, error,  reloadLists, deleteList, updateList };
};

export default useLists;