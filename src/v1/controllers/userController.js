const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { fetchUsers, fetchSingleUser, addUser, updateUser, deleteUser, loginUser } = require('../Data/db');
const { JWT_SECRET } = require('../middleware/authMiddleware');

// Hash password med bcrypt
async function hashPassword(password) {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
}

// GET /api/users - Hent alle brukere, må være logget inn
async function getUsers(req, res) {
    try {
        const users = await fetchUsers();
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

// GET /api/users/:username - Hent en enkelt bruker
async function getUserByUsername(req, res) {
    try {
        const username = req.params.username;
        
        // Only allow users to view their own profile or admins to view any
        if (req.user.role !== 'admin' && req.user.username !== username) {
            return res.status(403).json({ message: 'Du kan kun se din egen profil' });
        }
        
        const user = await fetchSingleUser(username);
        
        if (!user || user.length === 0) {
            return res.status(404).json({ message: 'Bruker ikke funnet' });
        }
        
        res.json(user[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

// POST /api/users - Opprett en ny bruker
async function createUser(req, res) {
    try {
        const { username, password, role } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ message: 'Username og password er påkrevd' });
        }
        
        // db.js hasherer passordet, så send det rett til db
        const result = await addUser(username, password, role);
        res.status(201).json({ 
            message: 'Bruker opprettet', 
            affectedRows: result.affectedRows 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

// PUT /api/users/:username - Oppdater en bruker
async function updateUserByUsername(req, res) {
    try {
        const username = req.params.username;
        const { password, role } = req.body;
        
        // Only allow users to update their own profile or admins to update roles
        if (req.user.role !== 'admin' && req.user.username !== username) {
            return res.status(403).json({ message: 'Du kan kun oppdatere din egen profil' });
        }
        
        if (!password) {
            return res.status(400).json({ message: 'Password er påkrevd' });
        }
        
        // Don't hash here - db.js will handle hashing
        const result = await updateUser(username, password, role);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Bruker ikke funnet' });
        }
        
        res.json({ message: 'Bruker oppdatert', affectedRows: result.affectedRows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

// DELETE /api/users/:username - Slett en bruker
async function deleteUserByUsername(req, res) {
    try {
        const username = req.params.username;
        const result = await deleteUser(username);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Bruker ikke funnet' });
        }
        
        res.json({ message: 'Bruker slettet', affectedRows: result.affectedRows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

// POST /api/login - Login og få JWT token
async function login(req, res) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Log inn med brukernavn og passord' });
        }

        const user = await loginUser(username, password);

        if (!user) {
            return res.status(401).json({ message: 'Ugyldig brukernavn eller passord' });
        }

        // Opprett JWT token
        const token = jwt.sign(
            { username: user.Username, role: user.Role },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ 
            message: 'Innlogging vellykket',
            token: token,
            user: { username: user.Username, role: user.Role }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

// POST /api/register - Registrer ny bruker
async function register(req, res) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username og password er påkrevd' });
        }

        // Sjekk om brukeren allerede eksisterer
        const existingUser = await fetchSingleUser(username);
        if (existingUser && existingUser.length > 0) {
            return res.status(409).json({ message: 'Brukernavnet er allerede tatt' });
        }

        // db.js hasherer passordet, så send det rett til db
        const result = await addUser(username, password, 'user');

        res.status(201).json({ 
            message: 'Bruker registrert vellykket',
            username: username,
            role: 'user'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

module.exports = {
    getUsers,
    getUserByUsername,
    createUser,
    updateUserByUsername,
    deleteUserByUsername,
    login,
    register
};
