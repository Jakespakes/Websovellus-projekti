import { useState } from 'react';
import axios from 'axios';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Dropdown from 'react-bootstrap/Dropdown';

export default function Movielist({ movieId }) {
    const [movieList, setMovieList] = useState([]);

    const [submitResponse, setSubmitResponse] = useState("");
    const [createResponse, setCreateResponse] = useState("");
    
    const [listError, setListError] = useState("");
    const [submitError, setSubmitError] = useState("");
    const [createError, setCreateError] = useState("");

    const [open, setOpen] = useState(false);
    const [selectedListId, setSelectedListId] = useState(0);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [listsLoaded, setListsLoaded] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [isPublic, setIsPublic] = useState(false);

    const selectedList =
        movieList.find((list) => list.id == selectedListId)?.name;

    const checkForLists = async () => {
        setShowCreateForm(false);
        setOpen(true);
        setListError("");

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
            setListError(err.message);
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitError("");
        setSubmitResponse("");

        try {
            const { data } = await axios.post(
                `/api/lists/${selectedListId}/movies`,
                { movieId },
                { withCredentials: true }
            );

            setSubmitResponse(data);
        } catch (err) {
            setSubmitError(err.message);
        }
    }

    async function handleCreateNewList(e) {
        e.preventDefault();

        if (name.trim().length < 3) {
            setCreateError("Nimen pitää olla vähintään kolme merkkiä pitkä");
            return;
        }

        setCreateResponse("");

        try {
            const { data } = await axios.post(
                `/api/lists/`,
                { name, description, isPublic },
                { withCredentials: true }
            );

            setCreateResponse(data);
        } catch (err) {
            setCreateError(err.message);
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

            {listError && (
                <div className="alert alert-danger mt-3" role="alert">
                    {listError}
                </div>
            )}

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

                    {createError && (
                        <div className='alert alert-danger mt-3' role="alert">
                            {createError}
                        </div>
                    )}

                    {createResponse && (
                        <div className='alert alert-success mt-3'>
                            {createResponse.message}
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

                    {submitError && (
                        <div className='alert alert-danger mt-3' role="alert">
                            {submitError}
                        </div>
                    )}

                    {submitResponse && (
                        <div className='alert alert-success mt-3'>
                            {submitResponse.message}
                        </div>
                    )}

                </Form>
            )}
        </div>
    );
}