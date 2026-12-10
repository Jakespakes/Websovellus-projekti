import { useState } from 'react';
import axios from 'axios';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Dropdown from 'react-bootstrap/Dropdown';

export default function Movielist({ movieId }) {
    const [open, setOpen] = useState(false);
    const [movieList, setMovieList] = useState([]);
    const [selectedListId, setSelectedListId] = useState(0);

    const [listResponse, setListResponse] = useState('');
    const [movieResponse, setMovieResponse] = useState("");
    const [response, setResponse] = useState("");
    const [listError, setListError] = useState("");
    const [movieError, setMovieError] = useState("");
    const [postError, setPostError] = useState("");

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [listsLoaded, setListsLoaded] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [isPublic, setIsPublic] = useState(false);

    const selectedList =
        movieList.find((list) => list.id == selectedListId)?.name
        ?? "Valitse lista";

    const checkForLists = async () => {
        setShowCreateForm(false);
        setOpen(true);

        try {
            const { data } = await axios.get('/api/lists/', {
                withCredentials: true
            });
            
            const lists = [
                ...(data.personalLists ?? []),
                ...(data.groupLists ?? [])
            ];

            setMovieList(lists);
            setSelectedListId(lists[0]?.id ?? "");
            setListsLoaded(true);
        } catch (err) {
            console.log(err);
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            const { data } = await axios.post(
                `/api/lists/${selectedListId}/movies`,
                { movieId },
                { withCredentials: true }
            );

            setResponse(data);
        } catch (err) {
            console.error(err);
        }
    }

    async function handleCreateNewList(e) {
        e.preventDefault();

        try {
            const { data } = await axios.post(
                `/api/lists/`,
                { name, description, isPublic },
                { withCredentials: true }
            );

            setResponse(data);
        } catch (err) {
            console.error(err);
        }
    }

    return (
        <div>
            <h3 className='pt-4'>Lisää listaan!</h3>
            <Button
                className='m-2' 
                type="button" 
                onClick={() => checkForLists()}
                variant='primary'
            >
                Lisää listaan
            </Button>
    
            <Button 
                className='m-2'
                type="button" 
                onClick={() => {
                    setOpen(false);
                    setShowCreateForm(true);
                }}
                variant='warning'
            >
                Tee lista
            </Button>

            {showCreateForm && (
                <Form className="text-start" onSubmit={handleCreateNewList}>
                    <Form.Group className='mb-3' controlId="formBasicName">
                        <Form.Label className='pt-2'>
                            Listan nimi
                        </Form.Label>
                        <Form.Control 
                            placeholder="Listan nimi"
                            type="name"
                            onChange={(e) => setName(e.target.value)}
                        />
                    </Form.Group>
                    <Form.Group className='mb3' controlId='formBasicDescription'>
                        <Form.Label className=''>
                            Listan kuvaus
                        </Form.Label>
                        <Form.Control
                            placeholder="Listan kuvaus"
                            as="textarea" rows={3}
                            type="description"
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </Form.Group>
                    <Form.Check
                        className='pt-2 pb-2'
                        type="checkbox"
                        id="isPublic"
                        checked={isPublic}
                        onChange={(e) => setIsPublic(e.target.checked)}
                        label="Haluatko listasta julkisen?"
                    />
                    <Button type="submit" variant='success'>
                        Luo lista
                    </Button>
                    {response && (
                        <div className='alert alert-success mt-3'>
                            {response.message}
                        </div>
                    )}
                </Form>
            )}

            {open && listsLoaded && movieList.length > 0 && ( 
                <Form 
                    className='mt-2'
                    onSubmit={handleSubmit}
                >
                    <div className="d-flex justify-content-center">
                        <Dropdown
                            className="w-75"
                            onSelect={(e) => setSelectedListId(e)}
                        >
                            <Dropdown.Toggle
                                className="w-75"
                                variant="light"
                            >
                                {selectedList}
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                                {movieList.map((list) => (
                                    <Dropdown.Item key={list.id} eventKey={list.id}>
                                        {list.name}
                                    </Dropdown.Item>
                                ))}
                            </Dropdown.Menu>
                        </Dropdown>
                    </div>
                    <Button 
                        className='m-3'
                        type='submit'
                        variant="success"
                    >
                        Lisää
                    </Button>
                    {response && (
                        <div className='alert alert-success mt-3'>
                            {response.message}
                        </div>
                    )}

                </Form>
            )}
        </div>
    );
}