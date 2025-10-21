const { timingSafeEqual } = require('../utils');

/**
 * Create a middleware to validate API Key Secrets
 * @param {Object} options - Middleware configuration
 * @param {string} options.apiKeySecret - The expected API key secret to validate against
 * @returns {Function} Express middleware function that validates API Key Secrets from the 'x-api-key-secret' header
 */
function createApiKeyMiddleware(options) {
    return (req, res, next) => {
        const apiKeySecret = req.header('x-api-key-secret') || '';

        console.log(`Received API Key: ${apiKeySecret}`);

        if (apiKeySecret && timingSafeEqual(apiKeySecret, options.apiKeySecret)) {
            req.user = { method: 'API Key', id: 'api-key-user' };
            next();
        } else {
            res.status(401).send('Unauthorized: Invalid API Key');
        }
    };
}

module.exports = { createApiKeyMiddleware };
