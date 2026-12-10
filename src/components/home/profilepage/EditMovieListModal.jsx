import { useState, useEffect } from 'react';
import Modal from 'react-bootstrap/Modal';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';

function EditMovieListModal({show, onClose, list, updateList}) {

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isPublic, setIsPublic] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (list) {
            setName(list.name || '');
            setDescription(list.description || '');
            setIsPublic(list.is_public);
        }
    }, [list]);

    async function handleSubmit(event) {
        event.preventDefault();

        try {
            setSaving(true);
            setError('');

            await updateList(list.id, name, description, isPublic);

            onClose();

        } catch (error) {
            setError(error.response?.data?.message || error.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <Modal show={show} onHide={onClose} centered>
            <Form onSubmit={handleSubmit}>
                <Modal.Header closeButton>
                    <Modal.Title>Muokkaa elokuvalistaa</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && (
                        <div className="alert alert-danger">{error}</div>
                    )}
                    <Form.Group className="mb-3">
                        <Form.Label>Listan nimi</Form.Label>
                        <Form.Control type="text" value={name}
                            onChange={(event) => setName(event.target.value)}
                            required
                        />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Kuvaus</Form.Label>
                        <Form.Control as="textarea" rows={3} value={description}
                            onChange={(event) =>setDescription(event.target.value)}
                        />
                    </Form.Group>
                    <Form.Group>
                        <Form.Check type="switch" id="movie-list-public" label="Julkinen lista" checked={isPublic}
                            onChange={(event) => setIsPublic(event.target.checked)}
                        />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onClose}>Peruuta</Button>
                    <Button variant="primary" type="submit" disabled={saving}>
                        {saving ? 'Tallennetaan...' : 'Tallenna muutokset'}</Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
}

export default EditMovieListModal;