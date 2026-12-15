import { sendMessage, getGroupMessages, getMessageByMessageId, editMessage, removeMessage } from "../services/messageService.js";

// ==========================================
// UUDEN VIESTIN LÄHETTÄMINEN
// ==========================================

export async function createMessage(req, res, next){
    
    try {
        // Tallennetaan uusi viesti tietokantaan servicen kautta. Service tarkistaa myös käyttäjän oikeuden lähettää viestejä.
        const userMessage = await sendMessage(req.params.id, req.user.id, req.body.content);

        // Lähetetään Socket.IO-tapahtuma ryhmän keskusteluhuoneeseen.
        // req.io tarkoittaa Expressiin liitettyä Socket.IO-palvelinta.
        // .to() määrittää huoneen, johon tapahtuma lähetetään.
        // .emit() lähettää tapahtuman kaikille kyseiseen huoneeseen liittyneille Socket.IO-yhteyksille.
        // 'new-message' on tapahtuman nimi ja userMessage sisältää uuden viestin tiedot.
        // Tämän ansiosta viesti ilmestyy keskusteluun ilman sivun päivittämistä.
        req.io.to(`group-${req.params.id}`).emit('new-message', userMessage);
        // Palautetaan HTTP-vastaus viestin lähettäjälle.
        res.status(201).json({message: 'Viesti lähetetty', data: userMessage});
    } catch (error){
        next(error);
    }
}

// ==========================================
// RYHMÄN VIESTIEN HAKEMINEN
// ==========================================

export async function getMessages(req, res, next){

    try {
        // Haetaan ryhmän aikaisemmat viestit tietokannasta.
        // Tässä ei käytetä Socket.IO:ta, koska kyseessä on tavallinen HTTP GET -pyyntö.
        // Socket.IO:ta käytetään myöhemmin uusien
        // viestien reaaliaikaiseen vastaanottamiseen.
        const messages = await getGroupMessages(req.params.id, req.user.id);
        res.json(messages);
    } catch (error){
        next(error);
    }
}

// ==========================================
// VIESTIN MUOKKAAMINEN
// ==========================================

export async function updateMessage(req, res, next){

    try {
        // Päivitetään viesti tietokantaan.
        // Service tarkistaa, että käyttäjällä on oikeus muokata kyseistä viestiä.
        const userMessage = await editMessage(req.params.messageId, req.user.id, req.body.content);

        // Ilmoitetaan kaikille ryhmän keskusteluun liittyneille Socket.IO-yhteyksille, että viestiä on muokattu.
        // 'message-updated' sisältää päivitetyn viestiobjektin.
        // Frontend voi tämän tapahtuman perusteella korvata vanhan viestin päivitetyillä tiedoilla ilman koko keskustelun lataamista uudelleen.
        req.io.to(`group-${userMessage.group_id}`).emit('message-updated', userMessage);
        res.status(200).json({message: 'Viesti päivitetty', data: userMessage});
    } catch (error){
        next(error);
    }
}

// ==========================================
// VIESTIN POISTAMINEN
// ==========================================

export async function deleteMessage(req, res, next){

    try {
        // Haetaan poistettava viesti, jotta tiedetään, mihin ryhmään viesti kuuluu.
        const message = await getMessageByMessageId(req.params.messageId);

        // Poistetaan viesti tietokannasta. Service tarkistaa käyttäjän poisto-oikeudet.
        await removeMessage(req.params.messageId, req.user.id);

        // Lähetetään ryhmän keskusteluun Socket.IO-tapahtuma, joka kertoo viestin poistamisesta.
        // 'message-deleted' sisältää poistettavan viestin ID:n.
        // Frontend poistaa tämän ID:n perusteella viestin keskustelun näkyvästä listasta ilman sivun päivitystä.
        req.io.to(`group-${message.group_id}`).emit('message-deleted', req.params.messageId);
        res.status(200).json({message: 'Viesti poistettu'});
    } catch (error){
        next(error);
    }
}

