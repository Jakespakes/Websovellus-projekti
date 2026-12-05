import useGroupLists from '../../hooks/useGroupLists.js';
import GroupMovieListCard from './GroupMovieListCard.jsx';

function GroupMovieLists({ groupId }) {
    const {
        movieLists,
        loading,
        error,
        showListForm,
        setShowListForm,
        newListName,
        setNewListName,
        newListDescription,
        setNewListDescription,
        createList,
        updateList,
        deleteList
    } = useGroupLists(groupId);

    async function handleSubmit(event) {
        // Prevent the form from refreshing the entire page.
        event.preventDefault();
        await createList();
    }

    if (loading) {
        return (
        <div className="card">
            <div className="card-body text-center">
                <div className="spinner-border" role="status"/>
            </div>
        </div>);
        }
    
    return (
        <div className="card shadow-sm">
            <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2 className="mb-0">Ryhmän elokuvalistat</h2>
                    {!showListForm && (
                        <button className="btn btn-primary" onClick={() => setShowListForm(true)}>Luo uusi elokuvalista</button>
                    )}
                </div>
                {error && (
                    <div className="alert alert-danger">{error}</div>
                )}
                {showListForm && (
                    <form onSubmit={handleSubmit} className="mb-4">
                        <div className="mb-3">
                            <label htmlFor="listName" className="text-dark form-label">Listan nimi</label>
                            <input id="listName" type="text" className="form-control" 
                                value={newListName}
                                onChange={(event) => setNewListName(event.target.value)}
                                required/>
                        </div>
                        <div className="mb-3">
                            <label htmlFor="listDescription" className="text-dark form-label">Kuvaus</label>
                                <textarea id="listDescription" className="form-control" rows="3"
                                value={newListDescription}
                                onChange={(event) => setNewListDescription(event.target.value)}/>
                        </div>
                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-success">Tallenna</button>
                            {/* Close the form without creating a list */}
                                <button type="button" className="btn btn-outline-secondary"
                                    onClick={() => { 
                                        setShowListForm(false);
                                        setNewListName('');
                                        setNewListDescription('');
                                    }}>
                                    Peruuta
                                </button>
                        </div>
                    </form>
                    )
                }
                {/* Display existing movie lists */}
                {movieLists.length === 0 ? (
                    <div className="alert alert-info mb-0">
                        Ryhmällä ei ole vielä elokuvalistoja.
                    </div>
                ) : (
                    <div className="row g-3">
                        {movieLists.map(list => (
                            <div key={list.id} className="col-12 col-md-6 col-lg-4">
                                <GroupMovieListCard list={list} updateList={updateList} deleteList={deleteList}/>
                    </div>
                    ))}
                    </div>
                )}  
            </div>
        </div>
    );
}

export default GroupMovieLists;