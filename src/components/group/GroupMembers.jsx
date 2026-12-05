function GroupMembers({members, user, group, removeMember, updateMemberRole, transferOwnership}) {

    const isOwner = group?.owner_id === user?.id;

    function canRemoveMember(member) {
        if (!isOwner) {
            return false;
        }
        return (member.id !== group?.owner_id);
    }

    async function handleRemoveMember(member) {
        const confirmed = window.confirm(`Poistetaanko käyttäjä ${member.username} ryhmästä?`);
        if (!confirmed) {
            return;
        }
        try {
            await removeMember(member.id);
        } catch (error) {
            alert(error.response?.data?.message || 'Jäsenen poistaminen epäonnistui.');
        }
    }

    function canTransferOwnership(member) {
        return (isOwner && member.id !== group?.owner_id);
    }

    async function handleTransferOwnership(member) {
        const confirmed = window.confirm(`Siirretäänkö omistajuus käyttäjälle ${member.username}?`);

        if (!confirmed) {
            return;
        }
        try {
            await transferOwnership(member.id);
            alert('Omistajuus siirretty.');
        } catch (error) {
            alert(error.message);
        }
    }

    function canEditRole(member) {
        return (isOwner && member.id !== group?.owner_id);
    }

    async function handleRoleChange(memberId, role) {
        try {
            await updateMemberRole(memberId, role);

        } catch (error) {
            alert(error.response?.data?.message || 'Roolin vaihtaminen epäonnistui.');
        }
    }

    function getRoleLabel(role) {
        switch (role) {
            case 'admin':
                return 'Ylläpitäjä';
            case 'member':
                return 'Jäsen';
            default:
                return role;
        }
    }

    return (
        <div className="card shadow-sm">
            <div className="card-body">
                <h2 className="mb-4">Ryhmän jäsenet</h2>
                {members.length === 0 ? (
                    <div className="alert alert-info">Ryhmässä ei ole vielä jäseniä</div>
                ) : (
                    <ul className="list-group">
                        {members.map(member => (
                    <li key={member.id} className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                            <strong>{member.username}</strong>
                            {canEditRole(member)
                            ? (<select className="form-select form-select-sm ms-2" style={{width: '120px'}} value={member.role}
                                onChange={event => handleRoleChange(member.id, event.target.value)}>
                                <option value="member">{getRoleLabel('member')}</option>
                                <option value="admin">{getRoleLabel('admin')}</option></select>)
                            : (<span className="badge bg-secondary ms-2">{getRoleLabel(member.role)}</span>
                            )}
                        </div>
                        <div className="d-flex gap-2">
                            {canTransferOwnership(member)
                            && (<button type="button" className="btn btn-sm btn-outline-warning"
                                onClick={() => handleTransferOwnership(member)}>Vaihda omistajaksi</button>)
                            }
                            {canRemoveMember(member)
                            && (<button type="button" className="btn btn-sm btn-outline-danger"
                                onClick={() =>handleRemoveMember(member)}>Poista</button>
                            )}
                        </div>
                        </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

export default GroupMembers;