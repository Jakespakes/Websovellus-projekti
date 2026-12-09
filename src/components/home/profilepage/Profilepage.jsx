import './Profilepage.css';
import useLists from '../../../hooks/useList.js';
import useListItems from '../../../hooks/useListItems.js';
import useMovie from '../../../hooks/useMovie.js';
import useMovieCredits from '../../../hooks/useMovieCredits.js';
import Moviemodal from '../moviecard/Moviemodal.jsx';
import useUserProfile from '../../../hooks/useUserProfile.js';
import EditProfileModal from './EditProfileModal';
import ChangePasswordModal from './ChangePasswordModal';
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

function MovieList({ list }) {
    const { listItems, error } = useListItems(list.id);

    if (error) return (
        <p className="error-message">
            Elokuvan lataaminen epäonnistui: {error.message}
        </p>
    )

    return (
        <article className="list-item">
            <h4>{list.name}</h4>
            <p>{list.description}</p>
            <p>Julkinen: {list.is_public ? "Kyllä" : "Ei"}</p>
            <p>Listan elokuvat:</p>
            {listItems.length === 0 ? (
                <h3>Lista on tyhjä</h3>
            ) : (
                listItems.map((item) => (
                    <MovieListItem key={item.id} item={item} />
                ))
            )}
        </article>
    );
}

export default function Profilepage({ user }) {
    const { lists, error } = useLists();
    const { deleteAccount, updateProfile, changePassword} = useUserProfile();
    const [showEditProfile, setShowEditProfile] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);

    async function handleDeleteUser() {
        const confirmed = window.confirm('Haluatko varmasti poistaa käyttäjän? Toimintoa ei voi perua.');

        if (!confirmed) {
            return;
        }

        try {
            await deleteAccount();
            window.location.href = '/';

        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    }

    if (error) return (
        <p className="error-message">
            Listojen haku epäonnistui: {error.message}
        </p>
    );

    return (
        <section className="profile-page container">
            <div className="row mb-5">
                <div className="col-12 col-md-8 col-lg-6">
                    <div className="card profile-card shadow-sm">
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
            <h3 className="mb-4">Elokuvalistasi</h3>
            <div className="list-listing">
            {lists.map((list) => (
                <MovieList key={list.id} list={list} />
            ))}
            </div>
            <EditProfileModal show={showEditProfile} onClose={() => setShowEditProfile(false)} user={user} onSuccess={() => { window.location.reload();}}/>
            <ChangePasswordModal show={showChangePassword} onClose={() => setShowChangePassword(false)}/>
        </section>
    );
}