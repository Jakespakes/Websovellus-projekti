import useJoinGroup from '../../hooks/useJoinGroup.js';

function GroupHeader({group, groupId, isMember}) {
    const {sendingJoinRequest, joinRequestFeedback, error, sendJoinRequest} = useJoinGroup(groupId);

    return (
        <div className="card text-white mb-4 border-0 mt-5" style={{ background: 'linear-gradient(135deg,#35116b,#140527)'}}>
            <div className="card-body">
                <h1>{group?.name ?? 'Ladataan...'}</h1>
                <p>{group?.description ?? 'Ladataan...'}</p>
                <small>Ryhmän tunnus: {' '} {groupId}</small>
                {!isMember && (
                    <div className="mt-3">
                        <button className="btn btn-light" disabled={sendingJoinRequest}
                            onClick={sendJoinRequest}>
                                {sendingJoinRequest ? 'Lähetetään...' : 'Pyydä liittymistä ryhmään'}
                        </button>
                    </div>
                    )}
                {joinRequestFeedback && (
                    <div className="alert alert-success mt-3 mb-0">{joinRequestFeedback}</div>
                    )}
                {error && (
                    <div className="alert alert-danger mt-3 mb-0">{error}</div>
                    )}
            </div>
        </div>
    );
}

export default GroupHeader;