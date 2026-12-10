import "./NavBar.css";
import BsNavbar from "react-bootstrap/Navbar";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Button from "react-bootstrap/Button";
import { useEffect, useState } from "react";
import { Link } from 'react-router-dom';
import Offcanvas from "react-bootstrap/Offcanvas";
import { useLocation, useNavigate } from "react-router-dom";
import Dropdown from "react-bootstrap/Dropdown";

export default function NavBar({
  searchQuery,
  setSearchQuery,
  onLoginClick,
  user,
  onLogout,
  selectedSearchOption,
  setSelectedSearchOption
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const [showMenu, setShowMenu] = useState(false);
  const [input, setInput] = useState(searchQuery);

  useEffect(() => {
    setInput(searchQuery);
  }, [searchQuery]);

  // Timeout for search field
  useEffect(() => {
    if (input === searchQuery) {
      return;
    }

    const id = setTimeout(() => {
      setSearchQuery(input);
    }, 1000);

    return () => clearTimeout(id);
  }, [input, searchQuery]);

  function submitForm(e) {
    e.preventDefault();
    navigate("/");
  }

  const searchOptions = [
    ["movies", "Elokuvat"],
    ["persons", "Henkilöt"],
    ["genres", "Genret"],
    ["date", "Vuosiluku"]
  ];

  const selectedOptionLabel =
    searchOptions.find(([option]) => option === selectedSearchOption)?.[1]
    ?? "Valitse suodatin";

  function toggleProfilePage() {
    navigate(location.pathname === '/profile' ? '/' : '/profile');
  }

  return (
    <BsNavbar variant="dark" expand="md" fixed="top" className="movie-NavBar">
      <Link className="navbar-brand" to="/">
        <img className="img-fluid" src="/leffapuntari_logo.png" alt="Home-button" />
      </Link>

      <Container>
        <div className="navbar-content d-flex align-items-center w-100">
          <form
            className="search-content d-flex gap-2 align-items-center flex-grow-1"
            onSubmit={submitForm}
          >
            <input
              className="form-control"
              placeholder="Hae elokuvia tai näyttelijöitä"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <Dropdown autoClose="outside">
              <Dropdown.Toggle id="search-type-dropdown" type="button">
                {selectedOptionLabel}
              </Dropdown.Toggle>
              <Dropdown.Menu className="search-filter-menu">
                {searchOptions.map(([filter, label]) => (
                  <div className="search-filter-option" key={filter}>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={filter}
                      checked={selectedSearchOption === filter}
                      onChange={(e) => setSelectedSearchOption(
                        e.target.checked ? filter : null
                      )}
                    />
                    <label
                      className="form-check-label"
                      htmlFor={filter}
                    >
                      {label}
                    </label>
                  </div>
                ))}
              </Dropdown.Menu>
            </Dropdown>
          </form>

          <Nav className="ms-auto">
            {user ? (
              <div className="profile-button d-flex align-items-center gap-2">
                <Button className="desktop-groups" variant="outline-light" onClick={() => navigate('/groups')}>Ryhmät</Button>
                <Button className="desktop-profile" variant="outline-light" onClick={toggleProfilePage}>Tervetuloa, {user.username}</Button>
                <Button className="desktop-logout" variant="outline-light" onClick={onLogout}>Kirjaudu ulos</Button>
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
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-table-of-contents preview-icon"><path d="M16 5H3" /><path d="M16 12H3" /><path d="M16 19H3" /><path d="M21 5h.01" /><path d="M21 12h.01" /><path d="M21 19h.01" /></svg>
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
                variant="outline-light"
                className="w-100 mb-3"
                onClick={() => {
                  toggleProfilePage();
                  setShowMenu(false);
                }}
              >
                Tervetuloa, {user.username}
              </Button>
              <Button
                className="w-100 mb-3"
                onClick={() => {
                  navigate('/groups');
                  setShowMenu(false);
                }}
              >
                Ryhmät
              </Button>

              <Button
                className="w-100"
                onClick={onLogout}
              >
                Kirjaudu ulos
              </Button>
            </>
          )}
          <div className="tmdb-disclosure">
            <img className="tmdb-logo" src="/TMDB_logo.svg" alt="TMDB-logo" />
            <p>This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</p>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </BsNavbar >
  );
}