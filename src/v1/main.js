const express = require('express');
const cors = require('cors');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/users', userRoutes);

// Start server
app.listen(PORT, () => {
    console.log(`Server kjører på http://localhost:${PORT}`);
    console.log('Tilgjengelige endepunkter:');
    console.log('  POST   /api/users/register - Registrer ny bruker (ingen auth)');
    console.log('  POST   /api/users/login   - Login og få JWT token');
    console.log('  GET    /api/users         - Hent alle brukere (beskyttet)');
    console.log('  GET    /api/users/:username - Hent en bruker (beskyttet)');
    console.log('  POST   /api/users         - Opprett ny bruker (beskyttet + admin)');
    console.log('  PUT    /api/users/:username - Oppdater bruker (beskyttet)');
    console.log('  DELETE /api/users/:username - Slett bruker (beskyttet + admin)');
});
