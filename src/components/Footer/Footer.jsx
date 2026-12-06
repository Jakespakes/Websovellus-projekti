import "./Footer.css";
import Container from "react-bootstrap/Container";


export default function Footer() {
  return (
    <footer className="BS-Footer">
      <Container className="movie-footer">

          <h3>Movie Database</h3>
          <p>© 2026 Kaikki oikeudet pidätetään.</p>
          <Container className="disclosures">
          <p>Tehty projektina Oulun ammattikorkeakoulu TVT kurssille.</p>
          <Container className="tmdb-disclosure">
          <img className="tmdb-logo" src="/TMDB_logo.svg" alt="TMDB-logo" />
          <p>This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</p>
          </Container>
          </Container>
      </Container>
    </footer >
  );
}