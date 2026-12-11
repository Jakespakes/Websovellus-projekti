import "./Personmodal.css"
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';

export default function Personmodal({ onClose, person }) {
    return (
        <div className="person-modal-overlay" onClick={onClose}>
            <div
                className="person-modal-content text-center"
                onClick={(e) => e.stopPropagation()}>

                <button
                    className="modal-close"
                    onClick={onClose}
                >
                    &times;
                </button>

                <h2>{person.name}</h2>
                {person.profile_path ? (
                    <img src={`https://image.tmdb.org/t/p/w500${person.profile_path}`} alt={person.name}/>
                ) : (
                    <div className="no-profile-placeholder bg-dark text-white rounded d-flex align-items-center justify-content-center mx-auto">
                        Kuvaa ei saatavilla
                    </div>
                    )}
                <h4 className="mt-2"> Tunnettu teoksista</h4>

                <Row xs={2} md={3} className="g-3 justify-content-center">
                    {person.known_for.map((movie) => (
                        <Col key={movie.id}>
                            <Card className="person-known-for-card h-100 shadow-sm">
                                <Card.Body className="d-flex align-items-center justify-content-center">
                                    <Card.Title className="known-for-title">{movie?.title || movie.name} </Card.Title>
                                </Card.Body>
                                {movie.poster_path ? (
                                <Card.Img src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`} />
                                ) : (
                                <Card.Body className="d-flex align-items-center justify-content-center text-center bg-dark text-white" style={{height: '220px'}}>
                                    Kuvaa ei saatavilla
                                </Card.Body>
                                )}
                            </Card>
                        </Col>))}
                </Row>

            </div>
        </div>
    )
}
