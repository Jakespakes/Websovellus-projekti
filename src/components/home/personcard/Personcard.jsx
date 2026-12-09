import { useState } from "react"
import Personmodal from "./Personmodal";
import Carousel from 'react-bootstrap/Carousel';

export default function Personcard({ data, knownFor }) {
    const [selectedPerson, setSelectedPerson] = useState(null)
    const [index, setIndex] = useState(0);

    const handleSelect = (selectedIndex) => {
        setIndex(selectedIndex);
    };

    const handlePersonClick = (person) => {
        setSelectedPerson(person)
    }

    return (
        <>
            <Carousel activeIndex={index} onSelect={handleSelect} className="person-carousel pb-5">
            {data.map((person) => (
                <Carousel.Item key={person.id}>
                    {person.profile_path ? (
                        <img 
                            className="d-block mx-auto w-25 img-fluid"
                            src={`https://image.tmdb.org/t/p/w500${person.profile_path}`}
                            alt={`${person.original_name} profile`}
                            onClick={() => handlePersonClick(person)}
                        />
                    ) : (
                        <div
                            className="d-flex mx-auto w-25 align-items-center justify-content-center bg-dark text-white text-center"
                            style={{ aspectRatio: "2 / 3" }}
                            role="img"
                            aria-label="Kuvaa ei saatavilla"
                        >
                            Kuvaa ei saatavilla
                        </div>
                    )}
                        <button
                            type="button"
                            className="person-name"
                            onClick={() => handlePersonClick(person)}
                        >
                            {person.original_name}
                        </button>
                </Carousel.Item>
            ))}
            </Carousel>

            {selectedPerson && (
                <Personmodal
                    person={selectedPerson}
                    onClose={() => setSelectedPerson(null)} />
            )}
        </>
    );
}