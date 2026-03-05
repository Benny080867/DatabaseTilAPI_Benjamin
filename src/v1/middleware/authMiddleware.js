const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'din_hemmelige_nokkel_123';

// Middleware: Verifiserer JWT token
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

// Hvis ingen token, nekt tilgang
    if (!token) {
        return res.status(401).json({ message: 'Tilgang nektet - ingen token' });
    }

// Verifiser token
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Ugyldig token' });
        }
        req.user = user;
        next();
    });
}

//  Sjekk om bruker er admin
function requireAdmin(req, res, next) {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(403).json({ message: 'Kun administratorer har tilgang til denne operasjonen' });
    }
}

module.exports = {
    authenticateToken,
    requireAdmin,
    JWT_SECRET
};
