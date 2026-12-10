import { useState, useEffect } from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';

import useUserProfile from '../../../hooks/useUserProfile';

function EditProfileModal({ show, onClose, user, onSuccess}) {
    const { updateProfile } = useUserProfile();
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            setUsername(user.username || '');
            setEmail(user.email || '');
        }
    }, [user, show]);

    async function handleSubmit(event) {
        event.preventDefault();
        try {
            setSaving(true);
            setError('');
            const response = await updateProfile(username,email);

            if (onSuccess) {
                onSuccess(response);
            }
            onClose();

        } catch (error) {
            setError(error.response?.data?.message || error.response?.data?.error || error.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <Modal show={show} onHide={onClose} centered>
            <Form onSubmit={handleSubmit}>
                <Modal.Header closeButton>
                    <Modal.Title>Muokkaa käyttäjätietoja</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}
                    <Form.Group className="mb-3">
                        <Form.Label className="text-dark">Käyttäjänimi</Form.Label>
                        <Form.Control type="text" value={username} onChange={(event) => setUsername(event.target.value)} required/>
                    </Form.Group>
                    <Form.Group>
                        <Form.Label className="text-dark">Sähköposti</Form.Label>
                        <Form.Control type="email" value={email} onChange={(event) => setEmail(event.target.value)} required/>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onClose}>Peruuta</Button>
                    <Button variant="primary" type="submit" disabled={saving}>{saving ? 'Tallennetaan...' : 'Tallenna'}</Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
}

export default EditProfileModal;