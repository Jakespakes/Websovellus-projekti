
import { useState } from 'react';
import axios from 'axios';
import './GroupCreation.css';

function GroupCreation({ onClose, onSuccess }) {

    // Form states: store the values entered by the user.
    const [groupName, setGroupName] = useState('');
    const [description, setDescription] = useState('');

    // API states: control loading and feedback messages.
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [loading, setLoading] = useState(false);

    // This function runs when the user submits the form.
    const handleSubmit = async (e) => {

        // Prevent the browser from refreshing the page.
        e.preventDefault();

        // Clear any previous feedback message.
        setMessage('');
        setMessageType('');

        // Remove unnecessary whitespace before sending data.
        const trimmedName = groupName.trim();
        const trimmedDescription = description.trim();

        // Basic frontend validation.
        // The backend also performs its own validation.
        if (trimmedName.length < 3) {
            setMessage('Ryhmän nimi pitää olla vähintään 3 kirjainta pitkä.');
            setMessageType('error');
            return;
        }

        // Prepare the data that the backend expects.
        const groupData = {
            name: trimmedName,
            description: trimmedDescription
        };

        // Indicate that the API request is processing.
        setLoading(true);

        try {

        const { data } = await axios.post('/api/groups/',
            groupData,
            {
            withCredentials: true
            }
        );

        onSuccess(data.group);

        setGroupName('');
        setDescription('');

        } catch (error) {

        console.error('Ryhmän luonnissa tapahtui virhe',error);
        setMessage(error.response?.data?.error?.message || error.response?.data?.message || error.response?.data?.error || error.message);
        setMessageType('error');

        } finally {
        setLoading(false);
        }
    };

    return (
        <div className="group-creation-container">
            <div className="group-creation-card">

                <button
                    type="button"
                    className="close-button"
                    onClick={onClose}
                >
                    &times;
                </button>
                <div className="group-creation-header">
                    <h1>Luo ryhmä</h1>
                </div>

                {/* Connect the form submission to handleSubmit. */}
                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label htmlFor="groupName">Ryhmän nimi</label>

                        <input
                            id="groupName"
                            type="text"
                            placeholder="Ryhmän nimi"
                            value={groupName}
                            onChange={(e) => setGroupName(e.target.value)}
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Kuvaus</label>

                        <textarea
                            id="description"
                            placeholder="Ryhmän kuvaus"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows="4"
                        />
                    </div>

                    {/* Explain the group's visibility and membership rules. */}
                    <div className="group-visibility-info">
                        <p>
                            Kuka tahansa näkee ryhmän ja voi pyytää liittyä jäseneksi.
                            Vain jäsenet voivat tehdä elokuva-arvosteluja ja nähdä elokuvalistat.
                        </p>
                    </div>

                    {/* Display success or error feedback when available. */}
                    {message && (
                        <p className={`group-message ${messageType}`}>
                            {message}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="create-group-button"
                        disabled={loading}
                    >
                        {loading ? 'Luodaan ryhmää...' : 'Luo ryhmä'}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default GroupCreation;
