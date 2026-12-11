import { useState } from 'react';
import { Link } from 'react-router-dom';
import GroupCreation from '../components/group/GroupCreation';
import useGroups from '../hooks/useGroups';

function GroupsPage() {

    const { groups, myGroups, loading, error, searchGroups, reloadGroups } = useGroups();
    const [searchTerm, setSearchTerm] = useState('');
    const [showGroupCreation, setShowGroupCreation] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');


    async function handleSearch(event) {
        event.preventDefault();
        await searchGroups(searchTerm);
    }

    return (
        <div className="container py-4 mt-5 pt-5">
            <div className="d-flex justify-content-between align-items-center mb-4 mt-5">
            <h1 className="mb-0 text-light">Ryhmät</h1>
            <button className="btn btn-success" onClick={() => setShowGroupCreation(true)}>Luo ryhmä</button>
            </div>
            {successMessage && (
                <div className="alert alert-success"role="alert">{successMessage}</div>
            )}
            {error && (
                <div className="alert alert-danger">{error}</div>
            )}
            {loading && (
                <div className="text-center mb-4">
                    <div className="spinner-border" role="status"/>
                </div>
            )}

            {/* OMAT RYHMÄT */}

            <section className="mb-5">
                <h2 className="mb-3 text-light">Omat ryhmät</h2>

                {myGroups.length === 0 ? (
                    <div className="alert alert-info">Et kuulu vielä yhteenkään ryhmään.</div>
                ) : (
                    <div className="row g-3">
                        {myGroups.map(group => (
                            <div key={group.id} className="col-md-6 col-lg-4">
                                <div className="card h-100 shadow-sm">
                                    <div className="card-body">
                                        <h5 className="card-title">{group.name}</h5>
                                        <p className="card-text">{group.description || 'Ei kuvausta'}</p>
                                        <p className="text-muted mb-0">Rooli:{' '} {group.role === 'admin' ? 'Ylläpitäjä' : 'Jäsen'}</p>
                                    </div>
                                    <div className="card-footer bg-white border-0">
                                        <Link to={`/groups/${group.id}`} className="btn btn-primary">Avaa ryhmä</Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
            {/* HAKU */}
            <section className="mb-5">
                <h2 className="mb-3 text-light">Hae ryhmiä</h2>
                <form onSubmit={handleSearch}>
                    <div className="input-group">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Kirjoita ryhmän nimi..."
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                        />
                        <button type="submit" className="btn btn-outline-primary">Hae</button>
                    </div>
                </form>
            </section>

            {/* KAIKKI RYHMÄT */}

            <section>
                <h2 className="mb-3 text-light">Kaikki ryhmät</h2>
                {groups.length === 0 ? (
                    <div className="alert alert-info">Ryhmiä ei löytynyt</div>
                ) : (
                    <div className="row g-3 mb-5">
                        {groups.map(group => (
                            <div key={group.id} className="col-md-6 col-lg-4">
                                <div className="card h-100 shadow-sm">
                                    <div className="card-body">
                                        <h5 className="card-title">{group.name}</h5>
                                        <p className="card-text">{group.description || 'Ei kuvausta'}</p>
                                    </div>
                                    <div className="card-footer bg-white border-0">
                                        <Link to={`/groups/${group.id}`} className="btn btn-primary">Avaa ryhmä</Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
            {showGroupCreation && (
                <GroupCreation onClose={() => setShowGroupCreation(false)}
                    onSuccess={(group) => {
                    setShowGroupCreation(false);
                    setSuccessMessage(`Ryhmä "${group.name}" luotu onnistuneesti!`);
                    reloadGroups();
                    setTimeout(() => {setSuccessMessage('');}, 5000);
          }}
        />
      )}
        </div>
    );
}

export default GroupsPage;