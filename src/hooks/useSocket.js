import { io } from 'socket.io-client';

// Luodaan Socket.IO-yhteys backend-palvelimeen.
// Socket.IO mahdollistaa kaksisuuntaisen reaaliaikaisen tiedonsiirron front- ja backendin välillä.
// Yhteys muodostetaan automaattisesti, kun tämä moduuli ladataan.

const socket = io(
    import.meta.env.VITE_API_URL, // VITE_API_URL sisältää backendin osoitteen ympäristömuuttujasta.
    {
        // Sallitaan evästeiden lähettäminen yhteyden muodostuksessa (tätä tarvitaan esimerkiksi evästepohjaisessa autentikoinnissa)
        withCredentials: true
    }
);

// Viedään sama Socket.IO-yhteys muiden komponenttien ja hookkien käytettäväksi.
// Näin jokaisen komponentin ei tarvitse muodostaa omaa erillistä Socket.IO-yhteyttä.

export default socket;