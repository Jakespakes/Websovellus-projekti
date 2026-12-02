import "./NavBar.css";

import BsNavbar from "react-bootstrap/Navbar";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Button from "react-bootstrap/Button";
import { useNavigate } from "react-router-dom";

export default function NavBar({
  searchQuery,
  setSearchQuery,
  onLoginClick,
  user,
  onLogout
}) {
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <BsNavbar
      variant="dark"
      expand="lg"
      fixed="top"
      className="movie-NavBar"
    >
      <a className="navbar-brand" href="/">
        <img className="img-fluid" src="/leffapuntari_logo.png" alt="Home-button" />
      </a>

      <Container>




        <BsNavbar.Toggle aria-controls="navbar-content" />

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
              <div className="d-flex align-items-center gap-2">

                <Button
                  variant="link"
                  className="text-white text-decoration-none p-0"
                  onClick={() => navigate('/profile')}
                >
                  Tervetuloa, {user.username}
                </Button>

                <Button
                  variant="outline-light"
                  onClick={onLogout}
                >
                  Kirjaudu ulos
                </Button>

              </div>
            ) : (
              <Button
                variant="outline-light"
                onClick={onLoginClick}
              >
                Kirjaudu sisään
              </Button>
            )}

          </Nav>

        </div>

      </Container>
    </BsNavbar>
  );
}