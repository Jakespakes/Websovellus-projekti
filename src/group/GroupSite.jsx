import { useParams } from 'react-router-dom'
import './GroupSite.css'
import { useState, useEffect } from 'react'

function GroupSite({ user }) {
    // Get the group ID from the URL.
    const { groupID } = useParams()

    const [group, setGroup] = useState(null)
    const [members, setMembers] = useState([])
    const isMember = members.some(member => member.id === user?.id)
    const isAdmin = members.some(member => member.id === user?.id && member.role === 'admin')
    const [activeSection, setActiveSection] = useState('home')
    const [movieLists, setMovieLists] = useState([])

    // Controls whether the create-list form is visible.
    const [showListForm, setShowListForm] = useState(false)



    // GROUPS MOVIE LISTS USESTATES -->

    // Stores the values typed into the new-list form.
    const [newListName, setNewListName] = useState('')
    const [newListDescription, setNewListDescription] = useState('')

    // Stores feedback if list creation fails.
    const [listError, setListError] = useState('')



    // GROUP MANAGEMENT USESTATES-->

    // Stores the edited group name and description.
    const [editGroupName, setEditGroupName] = useState('')
    const [editGroupDescription, setEditGroupDescription] = useState('')

    // Controls whether the settings form is currently being saved.
    const [savingGroup, setSavingGroup] = useState(false)

    // Displays feedback after attempting to save group settings.
    const [groupSettingsMessage, setGroupSettingsMessage] = useState('') 

    // JOIN-REQUESTS -->
    // Store pending join requests, fetched from the backend.
    const [joinRequests, setJoinRequests] = useState([])

    // Tracks whether the join-request button is currently sending a request.
    const [sendingJoinRequest, setSendingJoinRequest] = useState(false)

    // Displays feedback after the user attempts to join.
    const [joinRequestFeedback, setJoinRequestFeedback] = useState('')

    // Tracks which join request is currently being handled.
    const [processingRequestID, setProcessingRequestID] = useState(null)

    // Displays feedback after approving or rejecting a request.
    const [joinManagementMessage, setJoinManagementMessage] = useState('')


    useEffect(() => {
    // Fetch the group using the ID from the URL.
        fetch(`/api/groups/${groupID}`, {
            credentials: 'include'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Ryhmän tietojen hakeminen epäonnistui');
            }
            return response.json();
        })
        .then(data => {
            console.log('Fetched group:', data);
            setGroup(data);
        })
        .catch(error => {
            console.error('Error fetching group:', error);
        });
    }, [groupID]);



    useEffect(() => {
    // Update the editable form fields whenever group data is loaded.
        if (group) {
            setEditGroupName(group.name || '')
            setEditGroupDescription(group.description || '')
        }
    }, [group])



    useEffect(() => {
        // Fetch the members belonging to this group.
        fetch(`/api/groups/${groupID}/members`, {
            credentials: 'include'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Jäsenten hakeminen epäonnistui');
            }
            return response.json();
        })
        .then(data => {
            console.log('Fetched members:', data);
            setMembers(data);
        })
        .catch(error => {
            console.error('Error fetching members:', error);
        });
    }, [groupID]);



    useEffect(() => {
        // Fetch the movilists belonging to this group.
        fetch(`/api/groups/${groupID}/lists`, {
            credentials: 'include'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Ryhmän elokuvalistojen hakeminen epäonnistui')
            }
            return response.json()
        })
        .then(data => {
            console.log('Fetched group movie lists:', data)
            setMovieLists(data)
        })
        .catch(error => {
            console.error('Error fetching group movie lists:', error)
        })
    }, [groupID]);



    //Fetch pending join requests for this group.
    useEffect(() => {
        fetch(`/api/groups/${groupID}/join-requests`, {
            credentials: 'include'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Liittymispyyntöjen hakeminen epäonnistui')
            }
            return response.json()
        })
        .then(data => {
            console.log('Fetched join requests:', data)
            setJoinRequests(data)
        })
        .catch(error => {
            console.error('Error fetching join requests:', error)
        })
    }, [groupID])



    // Creates a new movie list for this group.
    async function handleCreateList(event) {
    // Prevent the form from refreshing the entire page.
        event.preventDefault()

    // Clear any previous error message.
        setListError('')

        try {
            const response = await fetch(`/api/groups/${groupID}/lists`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: newListName,
                    description: newListDescription,
                    isPublic: true
                })
            })

            // Handle errors returned by the backend.
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))

            const errorMessage =
                typeof errorData.error === 'string '
                    ? errorData.error
                    : errorData.error?.message || errorData.message || `List creation failed (HTTP ${response.status})`
            throw new Error(errorMessage)
        }

        // Reset the form after successful creation.
        setNewListName('')
        setNewListDescription('')
        setShowListForm(false)

        // Fetch the updated lists so the new list appears immediately.
        const listsResponse = await fetch(`/api/groups/${groupID}/lists`, {
            credentials: 'include'
        })

        if (!listsResponse.ok) {
            throw new Error('Lista luotiin, mutta listojen päivitys epäonnistui')
        }

        const updatedLists = await listsResponse.json()
        setMovieLists(updatedLists)

        }
        catch (error) {
            console.error('Error creating movie list:', error)
            setListError(error.message)
        }
    }

    async function handleDeleteList(listID) {

        try {
            const response = await fetch(`/api/lists/${listID}`, {
                method: 'DELETE',
                credentials: 'include'
            })
            if (!response.ok) {
                throw new Error('Elokuvalistan poistaminen epäonnistui')
            }

            setMovieLists(prevLists =>
                prevLists.filter(list => list.id !== listID)
            )
        }
        catch (error) {
            console.error('Error deleting movie list:', error)
        }
    }


    // Saves the updated group information to the backend.
    async function handleUpdateGroup(event) {
        event.preventDefault()

        setSavingGroup(true)
        setGroupSettingsMessage('')

        try {
            const response = await fetch(`/api/groups/${groupID}`, {
                method: 'PATCH',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: editGroupName,
                    description: editGroupDescription
                })
            })

            if (!response.ok) {
                throw new Error('Ryhmän päivittäminen epäonnistui')
            }

            // Update the local group data so the page reflects the changes immediately.
            setGroup(prevGroup => ({
                ...prevGroup,
                name: editGroupName,
                description: editGroupDescription
            }))

            setGroupSettingsMessage('Ryhmän tiedot päivitetty onnistuneesti!')
        }
        catch (error) {
            console.error('Error updating group:', error)
            setGroupSettingsMessage(error.message)
        }
        finally {
            setSavingGroup(false)
        }
    }



    // Sends a join request to the current group.
    async function handleSendJoinRequest() {
        setSendingJoinRequest(true)
        setJoinRequestFeedback('')

        try {
            const response = await fetch(`/api/groups/${groupID}/join-request`, {
                method: 'POST',
                credentials: 'include'
            })

            const data = await response.json()

            if (!response.ok) {
                // Use the backend's error message if one is provided.
                const errorMessage = typeof data.error === 'string'
                    ? data.error
                    : data.error?.message || data.message || 'Liittymispyynnön lähettäminen epäonnistui'
                throw new Error(errorMessage)
            }

            setJoinRequestFeedback(data.message || 'Liittymispyyntö lähetetty!')
        }
        catch (error) {
            console.error('Error sending join request:', error)
            setJoinRequestFeedback(error.message)
        }
        finally {
            setSendingJoinRequest(false)
        }
    }




    async function handleJoinRequestAction(requestID, status) {
        setProcessingRequestID(requestID)
        setJoinManagementMessage('')

        try {
            const response = await fetch(
                `/api/groups/${groupID}/join-requests/${requestID}`,
                {
                    method: 'PATCH',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ status })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                const errorMessage = typeof data.error === 'string'
                    ? data.error
                    : data.error?.message || data.message || 'Liittymispyynnön käsittely epäonnistui'
                throw new Error(errorMessage)
            }

            setJoinRequests(prevRequests =>
                prevRequests.filter(request => request.id !== requestID)
            )

            setJoinManagementMessage(
                status === 'approved'
                    ? 'Liittympisyyntö hyväksytty'
                    : 'Liittymispyyntö hylätty'
            )
        }
        catch (error) {
            console.error('Error handling join request:', error)
            setJoinManagementMessage(error.message || 'Pyynnön käsittely epäonnistui')
        }
        finally {
            setProcessingRequestID(null)
        }
    }



    return (
    <div className="group-site">
        

        {/* Group information at the top of the page */}
        <section className="group-header">

            <h1>{group ? group.name : 'Ladataan ryhmää...'}</h1>
            <p>{group ? group.description : ''}</p>
            <p>Ryhmän ID: {groupID}</p>

            {/* Button for join requests*/}
            {!isMember && (
                <>
                    <button
                        onClick={handleSendJoinRequest}
                        disabled={sendingJoinRequest}
                    >
                        {sendingJoinRequest ? 'Lähetetään...' : 'Pyydä Liittymistä ryhmään'}
                    </button>
                    {joinRequestFeedback && (
                    <p>{joinRequestFeedback}</p>
                    )}
                </>
            )}
         </section>

      

        {/* Navigation between different group sections */}
        <nav className="group-navigation">

            <button onClick={() => setActiveSection('home')}>
                Ryhmän home-page
            </button>

            <button onClick={() => setActiveSection('lists')}>
                Elokuvalistat
            </button>

            <button onClick={() => setActiveSection('members')}>
                Jäsenet
            </button>

            <button onClick={() => setActiveSection('management')}>
                Ryhmänhallinta
            </button>

        </nav>

        {/* Main content of the selected group */}
        <main className="group-content">

            {/* Group homepage – individual movie reviews */}
            {activeSection === 'home' && (
                <section className="review-section">
                    <h2 className="review-feed">
                        Elokuva-arvostelut
                    </h2>

                    <div className="review-feed">
                        <p className="review-empty">
                            Tämän ryhmän jäsenet eivät ole vielä tehneet arvosteluja.
                        </p>
                    </div>
                </section>
            )}

            {/* Groups movielists */}
            {activeSection === 'lists' && (
                <section>
                    <h2>Ryhmän elokuvalistat</h2>

            {/* Button to open the create-list form */}
                {!showListForm && (
                <button onClick={() => setShowListForm(true)}>
                    Luo uusi elokuvalista
                </button>
            )}

            {/* Form for creating a new movie list */}
            {showListForm && (
                <form onSubmit={handleCreateList}>
                    <div>
                        <label htmlFor="list-name">Listan nimi</label>
                        <input
                            id="list-name"
                            type="text"
                            value={newListName}
                            onChange={(event) => setNewListName(event.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="list-description">Kuvaus</label>
                        <textarea
                            id="list-description"
                            value={newListDescription}
                            onChange={(event) => setNewListDescription(event.target.value)}
                        />
                    </div>

                    {/* Display an error if list creation fails */}
                    {listError && <p>{listError}</p>}

                    <button type="submit">Tallenna lista</button>

                    {/* Close the form without creating a list */}
                    <button
                        type="button"
                        onClick={() => {
                            setShowListForm(false)
                            setListError('')
                        }}
                    >
                        Peruuta
                    </button>
                </form>
            )}

            {/* Display existing movie lists */}
            {movieLists.length === 0 ? (
                <p>Ryhmällä ei ole vielä elokuvalistoja.</p>
            ) : (
                <ul>
                    {movieLists.map(list => (
                        <li key={list.id}>
                            <h3>{list.name}</h3>
                            <p>{list.description}</p>

                            {/*A button for admins to delete unwanted movielists*/}
                            {isAdmin && (
                                <button
                                onClick={() => handleDeleteList(list.id)}>
                                    Delete list
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            )}
                </section>
            )}

            {/* Group members */}
            {activeSection === 'members' && (
                <section className="group-members">
                    <h2>Ryhmän jäsenet</h2>

                    {members.length === 0 ? (
                        <p>Ryhmällä ei ole vielä jäseniä.</p>
                    ) : (
                    <ul className="group-members-list">
                        {members.map(member => (
                            <li key={member.id}>
                                <strong>{member.username}</strong>
                                <span> – {member.role}</span>
                            </li>
                        ))}
                    </ul>
                )}
                </section>
            )}

            {/* Group management */}
            {activeSection === 'management' && (
                <section>
                    <h2>Ryhmänhallinta</h2>
                    {/* Join request management */}
                    <section>
                        <h3>Liittymispyynnöt</h3>
                        {joinManagementMessage && (
                            <p>{joinManagementMessage}</p>
                        )}

                        {joinRequests.length === 0 ? (
                            <p>Ei avoimia liittymispyyntöjä.</p>
                        ) : (
                            <div>
                                {joinRequests.map(request => (
                                    <div key={request.id} className="join-request-card">
                                        <h4>{request.username}</h4>

                                        <p>Status: {request.status}</p>

                                        <p> Requested: {new Date(request.created_at).toLocaleString('fi-FI')}</p>

                                        {/* Hyväksy-nappi */}
                                        <button
                                            onClick={() => handleJoinRequestAction(request.id, 'approved')}
                                            disabled={processingRequestID === request.id}
                                        >
                                            {processingRequestID === request.id
                                                ? 'Käsitellään...'
                                                : 'Hyväksy'}
                                            </button>
                                        {/* Hylkää-nappi */ }
                                        <button
                                            onClick={() => handleJoinRequestAction(request.id, 'rejected')}
                                            disabled={processingRequestID === request.id}
                                        >
                                            {processingRequestID === request.id
                                                ? 'Käsitellään...'
                                                : 'Hylkää'}
                                        </button>

                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    <h3>Ryhmän asetukset</h3>

                    <form onSubmit={handleUpdateGroup}>
                        {/* Editable group name */}
                        <div>
                            <label htmlFor="group-name">Ryhmän nimi</label>
                            <input
                                id="group-name"
                                type="text"
                                value={editGroupName}
                                onChange={(event) => setEditGroupName(event.target.value)}
                                required
                                minLength={3}
                            />
                        </div>

                        {/* Editable group description */}
                        <div>
                        <label htmlFor="group-description">Ryhmän kuvaus</label>
                            <textarea
                                id="group-description"
                                value={editGroupDescription}
                                onChange={(event) => setEditGroupDescription(event.target.value)}
                            />
                        </div>

                        {/* Feedback for saving or errors */}
                        {groupSettingsMessage && (
                            <p>{groupSettingsMessage}</p>
                        )}

                        <button type="submit" disabled={savingGroup}>
                            {savingGroup ? 'Tallennetaan...' : 'Tallenna muutokset'}
                        </button>
                    </form>
                </section>
            )}
        </main>
    </div>
    )
}

export default GroupSite