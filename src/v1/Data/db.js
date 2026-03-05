const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

// Create connection pool for better performance and repository pattern
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'Skole123123',
    database: 'shoe_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Hash password with bcrypt
async function hashPassword(password) {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
}

// Verify password with bcrypt
async function verifyPassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
}

//Hent alle brukere fra databasen
async function fetchUsers() {
    try {
        const [results] = await pool.execute('SELECT * FROM users;');
        return results;
    } catch (error) {
        console.error(error);
    }
}

//Hent en enkelt bruker fra databasen ved brukernavn/username
async function fetchSingleUser(username) {
    try {
        const [results] = await pool.execute(
            'SELECT * FROM users WHERE Username = ?;',
            [username]
        );
        return results;
    } catch (error) {
        console.error(error);
    }
}

//legg til en ny bruker i databasen, med username, passord og rolle
async function addUser(username, password, role) {
    try {
        // Hash the password with bcrypt
        const hashedPassword = await hashPassword(password);

        const [result] = await pool.execute(
            'INSERT INTO users (Username, Password, Role) VALUES (?, ?, ?);',
            [username, hashedPassword, role || 'user']
        );
        return result;
    } catch (error) {
        console.error(error);
    }
}

//oppdatere en bruker i databsen med username, passord og rolle
async function updateUser(username, password, role) {
    try {
        // Hash t bcrypt
        const hashedPassword = await hashPassword(password);

        const [result] = await pool.execute(
            'UPDATE users SET Password = ?, Role = ? WHERE Username = ?;',
            [hashedPassword, role, username]
        );
        return result;
    } catch (error) {
        console.error(error);
    }
}

// Slett en bruker fra databasen ved brukernavn
async function deleteUser(username) {
    try {
        const [result] = await pool.execute(
            'DELETE FROM users WHERE Username = ?;',
            [username]
        );
        return result;
    } catch (error) {
        console.error(error);
    }
}

// Login function - verifies username and password
async function loginUser(username, password) {
    try {
        const [results] = await pool.execute(
            'SELECT * FROM users WHERE Username = ?;',
            [username]
        );

        if (results.length === 0) {
            return null;
        }

        const user = results[0];
        
        // Verify password with bcrypt
        const isValid = await verifyPassword(password, user.Password);
        
        if (isValid) {
            return user;
        }
        
        return null;
    } catch (error) {
        console.error(error);
        return null;
    }
}

//exporter alle funksjonene for bruk i andre filer

module.exports = {
    fetchUsers,
    fetchSingleUser,
    addUser,
    updateUser,
    deleteUser,
    loginUser,
    verifyPassword
};
