import 'dotenv/config'
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import http from 'http' // Importataan HTTP-palvelin Express-sovelluksen ympärille.
import { Server } from 'socket.io' // Socket.io server import
import errorHandler from './middleware/errorHandler.js'
import testRouter from './routes/testRouter.js'
import movieRouter from './routes/movieRouter.js'
import authRouter from './routes/authRouter.js'
import groupRouter from './routes/groupRouter.js'
import reviewRouter from './routes/reviewRouter.js'
import movieListRouter from './routes/movieListRouter.js'

const app = express()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const frontendDist = path.join(__dirname, '..', 'dist')

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: false }))
app.use(cookieParser())
app.use(express.static('public'));

// Luodaan HTTP-palvelin Express-sovelluksen ympärille.
// Socket.IO tarvitsee HTTP-palvelimen, johon se voi liittää oman reaaliaikaisen yhteytensä.
// Sama palvelin käsittelee sekä tavallisia HTTP-pyyntöjä että Socket.IO-yhteyksiä.

const server = http.createServer(app)

// Luodaan Socket.IO-palvelin HTTP-palvelimen yhteyteen.
const io = new Server(server, {
  cors: {
    // Sallitaan Socket.IO:n CORS-pyynnöt eri origineista.
    origin: true,
    // Sallitaan evästeiden lähettäminen Socket.IO-yhteydessä.
    credentials: true
  }
})

// Kuunnellaan uusia Socket.IO-yhteyksiä.
// 'connection'-tapahtuma suoritetaan aina, kun uusi Socket.IO-asiakas muodostaa yhteyden palvelimeen.

io.on('connection', socket => {

  // Kuunnellaan frontendistä lähetettävää 'join-group'-tapahtumaa.
  // Frontend lähettää tapahtuman mukana ryhmän tunnuksen (groupId).
  // Tämän avulla käyttäjän Socket.IO-yhteys voidaan liittää juuri kyseisen ryhmän omaan keskusteluhuoneeseen.
  socket.on('join-group', groupId => {
    // Liitetään käyttäjän socket ryhmäkohtaiseen huoneeseen groupId:n avulla
    // Huone mahdollistaa viestien lähettämisen vain kyseisen ryhmän keskusteluun liittyneille socket-yhteyksille.
    socket.join(`group-${groupId}`)
  })
})

// Lisätään Socket.IO-palvelin Expressin request-objektiin.
// Middlewaren ansiosta controllerit voivat käyttää Socket.IO-palvelinta req.io-muuttujan kautta.
// MessageController voi lähettää  reaaliaikaisia tapahtumia ilman, että Socket.IO-palvelinta tarvitsee alustaa jokaisessa controllerissa erikseen.

app.use((req, res, next) => {
  req.io = io
  next()
})

app.use('/api/tests', testRouter)
app.use('/api/movies', movieRouter)
app.use('/api/auth', authRouter)
app.use('/api/groups', groupRouter)
app.use('/api/review', reviewRouter)
app.use('/api/lists', movieListRouter)

// Health check endpoint for database connectivity
app.get('/api/health', async (req, res) => {
  try {
    const { pool } = await import('./models/db.js')
    await pool.query('SELECT 1')
    res.status(200).json({
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString()
    })
  }
})

app.use('/api', (req, res, next) => {
  const error = new Error('Not found')
  error.status = 404
  next(error)
})

app.use(express.static(frontendDist))

app.get(/.*/, (req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'))
})

app.use(errorHandler)

export default app
export { server }