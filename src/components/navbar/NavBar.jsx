import "./NavBar.css";

import BsNavbar from "react-bootstrap/Navbar";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Button from "react-bootstrap/Button";
import { useState } from "react";
import Offcanvas from "react-bootstrap/Offcanvas";
import { useLocation, useNavigate } from "react-router-dom";

export default function NavBar({
  searchQuery,
  setSearchQuery,
  onLoginClick,
  user,
  onLogout
}) {
  const navigate = useNavigate();
  const location = useLocation();


  const [showMenu, setShowMenu] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  function toggleProfilePage() {
    navigate(location.pathname === '/profile' ? '/' : '/profile');
  }

  return (
    <BsNavbar
      variant="dark"
      expand="md"
      fixed="top"
      className="movie-NavBar"
    >
      <a className="navbar-brand" href="/">
        <img className="img-fluid" src="/leffapuntari_logo.png" alt="Home-button" />
      </a>

      <Container>

        <div className="navbar-content d-flex align-items-center w-100">

          <form
            className="search-content d-flex gap-2 align-items-center flex-wrap flex-grow-1"
            onSubmit={handleSubmit}
          >

            <input
              className="form-control"
              placeholder="Etsi mitä vain"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          <Nav className="ms-auto">

            {user ? (
              <div className="profile-button d-flex align-items-center gap-2">

                <span className="text-white" onClick={toggleProfilePage}>
                  Tervetuloa, {user.username}
                </span>

                <Button
                  variant="link"
                  className="text-white text-decoration-none p-0"
                  onClick={() => {
                    navigate('/profile');

                    setTimeout(() => {
                      setShowMenu(false);
                    }, 300);
                  }}
                >

                </Button>
              </div>
            ) : (
              <Button className="desktop-login"
                variant="outline-light"
                onClick={onLoginClick}
              >
                Kirjaudu sisään
              </Button>
            )}
            <Button className="menuButton" variant="outline-light" onClick={() => setShowMenu(true)}>
              Menu
            </Button>
          </Nav>

        </div>
      </Container>
      <Offcanvas
        className="navbar-menu"
        show={showMenu}
        onHide={() => setShowMenu(false)}
        placement="end"
      >

        <Offcanvas.Header closeButton>

          <Offcanvas.Title className="navbar-offcanvas-title">
            Profile Menu
          </Offcanvas.Title>

        </Offcanvas.Header>

        <Offcanvas.Body className="Mobile-menu-body">

          {!user ? (

            <>


              <Button
                className="Mobile-login-button"
                onClick={() => {
                  setShowMenu(false);

                  setTimeout(() => {
                    onLoginClick();
                  }, 300);
                }}
              >
                Kirjaudu sisään
              </Button>

            </>

          ) : (

            <>
              <Button
                variant="link"
                className="text-white text-decoration-none p-0"
                onClick={() => {
                  toggleProfilePage();

                  setTimeout(() => {
                    setShowMenu(false);
                  }, 300);
                }}
              >
                Tervetuloa, {user.username}
              </Button>

              <Button
                className="w-100"
                onClick={onLogout}
              >
                Kirjaudu ulos
              </Button>
            </>

          )}

        </Offcanvas.Body>

      </Offcanvas>

    </BsNavbar >
  );
}