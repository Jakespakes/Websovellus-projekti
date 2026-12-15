import { useState, useEffect, useRef } from 'react';
import useGroupMessages from '../../hooks/useGroupMessages';

function GroupChat({ groupId, user, members, group}) {
    // useGroupMessages-hookki vastaa keskustelun viestien hakemisesta sekä niiden lähettämisestä, muokkaamisesta ja poistamisesta.
    // Hookki kuuntelee myös Socket.IO-tapahtumia, joiden avulla keskustelun viestit päivittyvätreaaliaikaisesti ilman sivun uudelleenlataamista.
    const {messages, loading, error, createMessage, deleteMessage, updateMessage } = useGroupMessages(groupId);
    const [content, setContent] = useState('');
    const [editingMessageId, setEditingMessageId] = useState(null);
    const [editContent, setEditContent] = useState('');
    const [savingMessage, setSavingMessage] = useState(false);
    const bottomRef = useRef(null);
    const currentMember = members?.find(member => member.id === user?.id);
    const isAdmin = currentMember?.role === 'admin';
    const isOwner = group?.owner_id === user?.id;

    useEffect(() => {
        bottomRef.current?.scrollIntoView({behavior: 'smooth'});
    }, [messages]);

    async function handleSubmit(event) {
        event.preventDefault();
        if (!content.trim()) {
            return;
        }
        await createMessage(content);
        setContent('');
    }

    function canDeleteMessage(message) {
        return (message.user_id === user?.id || isAdmin || isOwner);
    }

    function canEditMessage(message) {
        return (message.user_id === user?.id);
    }

    function startEditing(message) {
        setEditingMessageId(message.id);
        setEditContent(message.content);
    }

    async function handleDeleteMessage(messageId) {
        const confirmed = window.confirm('Poistetaanko viesti?');
            if (!confirmed) {
                return;
            }
            try {
                await deleteMessage(messageId);
            } catch {
                alert('Viestin poistaminen epäonnistui.');
            }
    }

    async function handleUpdateMessage() {
        if (!editContent.trim()) {
            alert('Viesti ei voi olla tyhjä.');
            return;
        }
        setSavingMessage(true);
        try {
            await updateMessage(editingMessageId, editContent);
            setEditingMessageId(null);
            setEditContent('');
        } catch {
            alert('Viestin päivittäminen epäonnistui.');
        } finally {
            setSavingMessage(false);
        }
    }

    if (loading) {
        return (
            <div className="card">
                <div className="card-body text-center">
                    <div className="spinner-border" role="status"/>
            </div>
        </div>);
    }

    if (error) {
        return (
            <div className="alert alert-danger">{error}</div>
        );
    }

    return (
        
        <div className="container-fluid">
            <div className="row justify-content-center">
                <div className="col-12 col-lg-8">
                    <div className="card shadow-sm">
                        <div className="card-header">Ryhmäkeskustelu</div>
                        <div className="card-body" style={{ height: '60vh', overflowY: 'auto' }}>
                            {/* 
                            Näytetään messages-statessa olevat viestit.

                            useGroupMessages-hookki päivittää tätä statea
                            automaattisesti Socket.IO-tapahtumien perusteella.

                            React renderöi muuttuneet viestit uudelleen
                            ilman koko sivun päivittämistä.
                            */}
                            {messages.map((message) => (
                                <div key={message.id} className="card mb-3">
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-center">
                                        <strong>{message.username}</strong>
                                        <div>
                                        <small>{new Date(message.created_at).toLocaleString('fi-FI')}</small>
                                        {canEditMessage(message)
                                        && editingMessageId !== message.id && (<button type="button" className="btn btn-sm btn-outline-primary ms-2"
                                            onClick={() =>startEditing(message)}>✏️</button>
                                        )}
                                        { canDeleteMessage(message)
                                        &&  (<button type="button" className="btn btn-sm btn-outline-danger ms-2"
                                            onClick={() =>handleDeleteMessage(message.id)}>🗑️</button>
                                        )}
                                        </div>
                                    </div>
                                    {editingMessageId === message.id ? (
                                        <div className="mt-2">
                                            <textarea className="form-control mb-2" value={editContent}
                                            onChange={event =>setEditContent(event.target.value)}/>
                                            <div className="d-flex gap-2">
                                                <button type="button" className="btn btn-success btn-sm"
                                                onClick={handleUpdateMessage} disabled={savingMessage}>{savingMessage ? 'Tallennetaan...' : 'Tallenna'}</button>
                                                <button type="button" className="btn btn-secondary btn-sm" disabled={savingMessage}
                                                onClick={() => {setEditingMessageId(null);
                                                setEditContent('');}}>Peruuta</button>
                                            </div>
                                        </div>
                                    ) : (<div className="mt-2">{message.content}</div>)}
                                </div>
                        </div>
                            ))}
                            <div ref={bottomRef}></div>
                        </div>
                        <div className="card-footer">
                            <form onSubmit={handleSubmit}>
                                <div className="input-group">
                                    <input type="text" className="form-control" placeholder="Kirjoita viesti..." value={content} onChange={(e) => setContent(e.target.value)} />
                                    <button className="btn btn-primary" type="submit">Lähetä</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default GroupChat;