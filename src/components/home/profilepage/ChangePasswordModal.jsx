import { useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';

import useUserProfile from '../../../hooks/useUserProfile';

function ChangePasswordModal({ show, onClose}) {

    const { changePassword } = useUserProfile();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    async function handleSubmit(event) {
        event.preventDefault();

        try {
            setError('');
            setSuccessMessage('');
            if (newPassword !== confirmPassword) {
                setError('Uudet salasanat eivät täsmää.');
                return;
            }
            setSaving(true);
            await changePassword(currentPassword, newPassword);
            setSuccessMessage('Salasana vaihdettu onnistuneesti.');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');

            setTimeout(() => {
                onClose();
            }, 1500);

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
                    <Modal.Title>Vaihda salasana</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}
                    {successMessage && (
                        <div className="alert alert-success">
                            {successMessage}
                        </div>
                    )}
                    <Form.Group className="mb-3">
                        <Form.Label className="text-dark">Nykyinen salasana</Form.Label>
                        <Form.Control type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required/>
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label className="text-dark">Uusi salasana</Form.Label>
                        <Form.Control type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required/>
                    </Form.Group>
                    <Form.Group>
                        <Form.Label className="text-dark">Vahvista uusi salasana</Form.Label>
                        <Form.Control type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required/>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onClose}>Peruuta</Button>
                    <Button variant="warning" type="submit" disabled={saving}>{saving ? 'Tallennetaan...' : 'Vaihda salasana'}</Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
}

export default ChangePasswordModal;