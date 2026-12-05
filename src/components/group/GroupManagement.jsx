import { useEffect, useState } from 'react';
import useJoinRequests from '../../hooks/useJoinRequests';
import { useNavigate} from 'react-router-dom';

function GroupManagement({group, updateGroup, deleteGroup, saving, deleting, groupId}) {

    const { joinRequests, loading, error, processingRequestID, joinManagementMessage, approveRequest, rejectRequest} = useJoinRequests(groupId);
    const [editGroupName, setEditGroupName] = useState('');
    const [editGroupDescription, setEditGroupDescription] = useState('');
    const [settingsMessage, setSettingsMessage] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        if (group) {
            setEditGroupName(group.name || '');
            setEditGroupDescription(group.description || '');
        }

    }, [group]);

    async function handleSaveGroup(event) {
        event.preventDefault();
        setSettingsMessage('');

        try {
            await updateGroup(editGroupName, editGroupDescription);
            setSettingsMessage('Ryhmän tiedot päivitetty.');
        } catch (error) {
            setSettingsMessage(error.message);
        }
    }

    async function handleDeleteGroup() {

        const confirmed = window.confirm('Haluatko varmasti poistaa ryhmän?');

        if (!confirmed) {
            return;
        }

        try {
            await deleteGroup();
            navigate('/groups');
        } catch (error) {
            alert(error.message);
        }
    }

    return (
        <div className="card shadow-sm">
            <div className="card-body">
                <h2 className="mb-4">Ryhmänhallinta</h2>

                {/* LIITTYMISPYYNNÖT */}
                <h4 className="mb-3">Liittymispyynnöt</h4>
                {joinManagementMessage && (
                        <div className="alert alert-success">{joinManagementMessage}</div>
                    )}
                {error && (
                    <div className="alert alert-danger">{error}</div>
                    )}
                {loading ? (
                    <div className="spinner-border" role="status"/>
                    ) : joinRequests.length === 0 ? (
                        <div className="alert alert-info">Ei avoimia liittymispyyntöjä</div>
                    ) : (
                        <div className="row g-3 mb-5">
                            {joinRequests.map(request => (
                                <div key={request.id}className="col-12">
                                    <div className="card">
                                        <div className="card-body">
                                            <h5>{request.username}</h5>
                                            <p className="mb-1">Status:{' '}{request.status}</p>
                                            <small className="text-muted">{new Date(request.created_at).toLocaleString('fi-FI')}</small>
                                            <div className="mt-3 d-flex gap-2">
                                                <button className="btn btn-success" disabled={processingRequestID === request.id}
                                                    onClick={() => approveRequest(request.id)}>Hyväksy</button>
                                                <button className="btn btn-danger" disabled={processingRequestID === request.id}
                                                    onClick={() =>rejectRequest(request.id)}>Hylkää</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                ))}
                        </div>
                    )}
                <hr className="my-4" />
                {/* RYHMÄN ASETUKSET */}
                <h4 className="mb-3">Ryhmän asetukset</h4>
                <form onSubmit={handleSaveGroup}>
                    <div className="mb-3">
                        <label className="form-label">Ryhmän nimi</label>
                        <input className="form-control" value={ editGroupName }
                            onChange={ event => setEditGroupName(event.target.value)}required/>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Ryhmän kuvaus</label>
                        <textarea rows="4" className="form-control" value={ editGroupDescription }
                            onChange={event => setEditGroupDescription(event.target.value)}/>
                    </div>
                    {settingsMessage && (
                            <div className="alert alert-info">{settingsMessage}</div>
                        )}
                    <div className="d-flex gap-2 flex-wrap">
                        <button type="submit" className="btn btn-primary" disabled={ saving }>
                            {saving ? 'Tallennetaan...': 'Tallenna muutokset'}
                        </button>
                        <button type="button" className="btn btn-danger" disabled={ deleting }
                            onClick={handleDeleteGroup}>
                            {deleting ? 'Poistetaan...' : 'Poista ryhmä'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default GroupManagement;