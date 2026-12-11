import './Profilepage.css';
import useLists from '../../../hooks/useList.js';
import useListItems from '../../../hooks/useListItems.js';
import useMovie from '../../../hooks/useMovie.js';
import useMovieCredits from '../../../hooks/useMovieCredits.js';
import Moviemodal from '../moviecard/Moviemodal.jsx';
import useUserProfile from '../../../hooks/useUserProfile.js';
import useShareMovieList from '../../../hooks/useShareMovieList.js';
import EditProfileModal from './EditProfileModal';
import ChangePasswordModal from './ChangePasswordModal';
import EditMovieListModal from './EditMovieListModal';
import { Link } from 'react-router-dom';
import { useState } from 'react';

function MovieListItem({ item }) {
    const { movie, error: movieError } = useMovie(item.movie_id);
    const { credits, creditsError } = useMovieCredits(item.movie_id);
    const [selectedMovie, setSelectedMovie] = useState(false);

    if (movieError) return (
        <p className="error-message">
            Elokuvan lataaminen epäonnistui {movieError.message}
        </p>
    );

    if (!movie) return (
        <p className="movie-list-item">
            Elokuvaa ladataan...
        </p>
    );

    return (
        <>
            <div className="movie-list-item">
                <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt="Elokuvan juliste"
                    onClick={() => setSelectedMovie(true)}
                />
                <p 
                    className="profile-page-movie-title"
                    onClick={() => setSelectedMovie(true)}
                >
                    {movie.title}
                </p>
            </div>

            {selectedMovie && credits && (
                <Moviemodal 
                    movie={credits}
                    onClose={() => setSelectedMovie(null)}
                />
            )}

            {selectedMovie && creditsError && (
                <p className='error-message'>
                    Elokuvien tietojen lataaminen epäonnistui: {creditsError.message}
                </p>
            )}
        </>
    );
}

function MovieList({ list, deleteList, onEdit, onShareSuccess}) {
    const { listItems, error } = useListItems(list.id);
    const { shareList } = useShareMovieList();

    async function handleDeleteList() {
        const confirmed = window.confirm(`Poistetaanko lista "${list.name}"?`);

            if (!confirmed) {
                return;
            }

            try {
                await deleteList(list.id);

            } catch (error) {
                alert(error.response?.data?.message || 'Listan poistaminen epäonnistui.');
            }
    }

    async function handleShare() {
        const success = await shareList(list.id);

        if (success) {
            onShareSuccess();
        }
    }


    if (error) return (
        <p className="error-message">
            Elokuvan lataaminen epäonnistui: {error.message}
        </p>
    )

return (
  <div className="col-12 col-md-6 col-xl-4">
    <div className="card list-card h-100 shadow-sm">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">{list.name}</h5>
        <span className={`badge ${list.is_public ? 'bg-success' : 'bg-secondary'}`}>
          {list.is_public ? 'Julkinen' : 'Yksityinen'}</span>
      </div>
      <div className="card-body">
        <p className="text-light">{list.description || 'Ei kuvausta'}</p>
        <h6>Listan elokuvat</h6>
        {listItems.length === 0 ? (
          <div className="alert alert-light">
            Lista on tyhjä
          </div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {listItems.slice(0, 3).map(item => (
              <MovieListItem key={item.id} item={item}/>
            ))}
          </div>
        )}
        {listItems.length > 3 && (
        <div className="text-center mt-3">
            <small className="text-light">+ {listItems.length - 3} muuta elokuvaa</small>
        </div>
        )}
      </div>
        <div className="card-footer d-flex flex-wrap gap-2 justify-content-center">
            <button className="btn btn-outline-warning" onClick={() => onEdit(list)}>Muokkaa</button>
            <button className="btn btn-outline-danger" onClick={handleDeleteList}>Poista</button>
            {listItems.length > 3 && (
            <Link to={`/lists/${list.id}`} className="btn btn-outline-secondary">Avaa lista</Link>
            )}
            <button className="btn btn-outline-primary" onClick={handleShare}>Jaa</button>
        </div>
    </div>
  </div>
);
}

export default function Profilepage({ user }) {
    const { lists, error, deleteList, updateList } = useLists();
    const { deleteAccount, updateProfile, changePassword} = useUserProfile();
    const [showEditProfile, setShowEditProfile] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [showEditListModal, setShowEditListModal] = useState(false);
    const [editingList, setEditingList] = useState(null);
    const [showShareToast, setShowShareToast] = useState(false);

    async function handleDeleteUser() {
        const confirmed = window.confirm('Haluatko varmasti poistaa käyttäjän? Toimintoa ei voi perua.');

        if (!confirmed) {
            return;
        }

        try {
            await deleteAccount();
            window.location.href = '/';

        } catch (error) {
            alert(error.response?.data?.error?.message || error.response?.data?.message || error.message);
        }
    }

    if (error) return (
        <p className="error-message">
            Listojen haku epäonnistui: {error.message}
        </p>
    );

    return (
        <section className="profile-page container pb-4 mt-5 pt-5">
            <div className="row mb-5">
                <div className="col-12 col-md-8 col-xl-8">
                    <div className="card profile-card shadow-sm mt-5">
                        <div className="card-body">
                            <h2 className="card-title mb-4">Käyttäjän tiedot</h2>
                            <div className="row gy-3">
                            <div className="col-5 text-light fw-semibold">Käyttäjänimi:</div><div className="col-7">{user.username}</div>
                            <div className="col-5 text-light fw-semibold">Sähköposti:</div><div className="col-7" >{user.email}</div>
                            <div className="col-5 text-light fw-semibold">Elokuvalistoja:</div><div className="col-7">{lists.length}</div>
                            <div className="col-5 text-light fw-semibold">Liittynyt:</div><div className="col-7">{new Date(user.created_at).toLocaleDateString('fi-FI')}</div>
                            <hr />
                                <div className="d-flex gap-2 flex-wrap mt-4">
                                    <button className="btn btn-primary" onClick={() => setShowEditProfile(true)}>Muokkaa tietoja</button>
                                    <button className="btn btn-warning" onClick={() => setShowChangePassword(true)}>Vaihda salasana</button>
                                    <button className="btn btn-danger" onClick={handleDeleteUser}>Poista käyttäjä</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {showShareToast && (
            <div className="toast show position-fixed top-0 end-0 m-3 text-bg-success"
                role="alert" style={{zIndex: 2000}}>
                <div className="toast-body">✅ Linkki kopioitu leikepöydälle!</div>
            </div>
            )}
            <h3 className="mb-4 text-white">Elokuvalistasi</h3>
            <div className="row g-4 mb-5">
            {lists.map((list) => (
                <MovieList key={list.id} list={list} deleteList={deleteList} 
                onEdit={(list) => {setEditingList(list); setShowEditListModal(true);}} 
                onShareSuccess={() => {setShowShareToast(true); setTimeout(() => {setShowShareToast(false);}, 3000);
            }}/>
            ))}
            </div>
            <EditProfileModal show={showEditProfile} onClose={() => setShowEditProfile(false)} user={user} onSuccess={() => { window.location.reload();}}/>
            <ChangePasswordModal show={showChangePassword} onClose={() => setShowChangePassword(false)}/>
            {editingList && (
                <EditMovieListModal show={showEditListModal} onClose={() => {setShowEditListModal(false); setEditingList(null);}} list={editingList} updateList={updateList}/>
            )}
        </section>
    );
}