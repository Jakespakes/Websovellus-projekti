import { useState } from 'react';
import useListItems from '../../hooks/useListItems';
import useShareMovieList from '../../hooks/useShareMovieList.js';
import useMovie from '../../hooks/useMovie';

function MovieListItem({item, onRemove}) {
    const {movie} = useMovie(item.movie_id);

    return (
        <li className="list-group-item d-flex justify-content-between align-items-center">
            <span>{movie?.title ?? 'Ladataan elokuvaa...'}</span>
            {onRemove && (<button type="button" className="btn btn-sm btn-outline-danger"
                onClick={() => onRemove(item.movie_id)}>🗑️</button>
            )}
        </li>
    );
}

function GroupMovieListCard({list, updateList, deleteList}) {

    const {listItems, error, removeMovie} = useListItems(list.id);
    const [editing, setEditing] = useState(false);
    const [editName, setEditName] = useState(list.name);
    const [editDescription,setEditDescription] = useState(list.description || '');
    const { shareList } = useShareMovieList();

    async function handleSave() {
        if (!editName.trim()) {
            alert('Listan nimi ei voi olla tyhjä.');
            return;
        }
        try {
            await updateList(list.id, editName, editDescription);
            setEditing(false);

        } catch (error) {
            alert(error.response?.data?.message || error.message);
         }
    }

    async function handleDelete() {

        const confirmed = window.confirm('Poistetaanko lista?');

        if (!confirmed) {
            return;
        }

        try {
            await deleteList(list.id);
        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    }

    async function handleRemoveMovie(movieId) {
        const confirmed = window.confirm('Poistetaanko elokuva listalta?');

        if (!confirmed) {
            return;
        }

        try {
            await removeMovie(movieId);

        } catch (error) {
            alert(error.response?.data?.message || 'Elokuvan poistaminen epäonnistui.');
        }
    }

    return (
        <div className="card h-100 shadow-sm">
            <div className="card-body">
                {editing ? (<>
                <input type="text" className="form-control mb-2" value={editName}
                    onChange={event => setEditName(event.target.value)}/>
                <textarea className="form-control mb-3" rows="3" value={editDescription}
                    onChange={event => setEditDescription(event.target.value)}/>
                </>)
                : (<>
                <h3 className="card-title">{list.name}</h3>
                <p className="card-text">{list.description ||'Ei kuvausta'}</p>
                </>)}
                <hr />
                <h6>Elokuvat</h6>
                { error && (<div className="alert alert-danger">Elokuvien lataus epäonnistui</div>
                )}
                {listItems.length === 0
                ? (<p className="text-muted mb-0">Lista on tyhjä</p>)
                : ( <ul className="list-group list-group-flush">
                    {listItems.map(item => (<MovieListItem key={item.movie_id} item={item} onRemove={editing ? null : handleRemoveMovie}/>))}
                </ul>)}
            </div>
            <div className="card-footer">
                {editing ? (
                    <div className="d-flex gap-2">
                        <button type="button"className="btn btn-success btn-sm"
                            onClick={handleSave}>Tallenna </button>
                        <button type="button" className="btn btn-secondary btn-sm"
                            onClick={() => {
                                setEditing(false);
                                setEditName(list.name);
                                setEditDescription(list.description || '');
                            }}>Peruuta</button>
                            </div>
                        )
                        : (
                        <div className="d-flex gap-2">
                            <button type="button" className="btn btn-outline-primary btn-sm"
                                onClick={() => setEditing(true)}>Muokkaa
                            </button>
                            <button type="button" className="btn btn-outline-danger btn-sm"
                                onClick={handleDelete}>Poista
                            </button>
                            <button className="btn btn-outline-primary"
                                onClick={() => shareList(list.id)}>Jaa
                            </button>
                        </div>
                        )}
            </div>
        </div>
    );
}

export default GroupMovieListCard;