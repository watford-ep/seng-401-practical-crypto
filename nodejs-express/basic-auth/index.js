const { timingSafeEqual, pbkdf2Hash } = require('../utils');

/**
 * Creates a basic authentication middleware for Express.js applications.
 * 
 * @param {Object} options - Configuration options for basic authentication
 * @param {string} options.username - The valid username for authentication
 * @param {string} options.password - The plain text password that will be hashed
 * @param {string} options.passwordSalt - The salt used for password hashing
 * @returns {Function} Express middleware function that validates basic auth credentials
 * 
 * @example
 * const authMiddleware = createBasicAuthMiddleware({
 *   username: 'admin',
 *   password: 'secretpassword',
 *   passwordSalt: 'randomsalt123'
 * });
 * 
 * app.use('/api', authMiddleware);
 */
function createBasicAuthMiddleware(options) {
    const API_USERNAME = options.username;
    const API_PASSWORD_SALT = options.passwordSalt;
    const API_HASHED_PASSWORD = pbkdf2Hash(options.password, API_PASSWORD_SALT);

    return (req, res, next) => {
        const authHeader = req.headers['authorization'];
        if (!authHeader || !authHeader.startsWith('Basic ')) {
            res.setHeader('WWW-Authenticate', 'Basic realm="Secure Area"');
            return res.status(401).send('Unauthorized: Missing Authorization Header');
        }

        const base64Credentials = authHeader.split(' ')[1];
        const credentials = Buffer.from(base64Credentials, 'base64').toString('utf8');
        const [username, password] = credentials.split(':');

        console.log(`Attempted login with username: ${username}`);

        const hashedPassword = pbkdf2Hash(password, API_PASSWORD_SALT);

        // Compare both username and hashed password in a timing-safe manner
        if (timingSafeEqual(username + '\n' + hashedPassword, API_USERNAME + '\n' + API_HASHED_PASSWORD)) {
            req.user = { id: username, method: 'Basic Auth' };
            next();
        } else {
            res.setHeader('WWW-Authenticate', 'Basic realm="Secure Area"');
            return res.status(401).send('Unauthorized: Invalid Credentials');
        }
    };
}

module.exports = { createBasicAuthMiddleware };
