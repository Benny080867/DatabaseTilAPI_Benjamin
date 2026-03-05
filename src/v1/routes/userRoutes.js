const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');

// POST /api/login - Login (ingen autentisering trengs)
router.post('/login', userController.login);

// POST /api/register - Registrer ny bruker (ingen autentisering trengs)
router.post('/register', userController.register);

// GET /api/users - Hent alle brukere (beskyttet + admin)
router.get('/', authenticateToken, requireAdmin, userController.getUsers);

// GET /api/users/:username - Hent en bruker (beskyttet)
router.get('/:username', authenticateToken, userController.getUserByUsername);

// POST /api/users - Opprett ny bruker (beskyttet + admin)
router.post('/', authenticateToken, requireAdmin, userController.createUser);

// PUT /api/users/:username - Oppdater bruker (beskyttet)
router.put('/:username', authenticateToken, userController.updateUserByUsername);

// DELETE /api/users/:username - Slett bruker (beskyttet + admin)
router.delete('/:username', authenticateToken, requireAdmin, userController.deleteUserByUsername);

module.exports = router;
