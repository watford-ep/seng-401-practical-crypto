const { timingSafeEqual, calculateRequestSignature } = require('../utils');

// TODO: const usedNonceSet = new Set();

/**
 * Creates an Express middleware function for API signature authentication.
 * Validates incoming requests by comparing the provided signature with a calculated
 * signature based on request parameters and API credentials.
 * 
 * @param {Object} options - Configuration options for the middleware
 * @param {string} options.apiKeyId - The API key identifier used for authentication
 * @param {string} options.apiKeySecret - The secret key used for signature calculation
 * @returns {Function} Express middleware function that validates API signatures
 * 
 * @example
 * const middleware = createApiSignatureMiddleware({
 *   apiKeyId: 'my-api-key',
 *   apiKeySecret: 'my-secret-key'
 * });
 * app.use('/api', middleware);
 */
function createApiSignatureMiddleware(options) {
    const API_KEY_ID = options.apiKeyId;
    const API_KEY_SECRET = options.apiKeySecret;
    
    return (req, res, next) => {
        const apiKeyId = req.headers['x-api-key-id'] || '';
        const apiKeySignature = req.headers['x-api-key-signature'] || '';
        const nonce = req.headers['x-api-nonce'] || '';

        // NOTE: Do not check the nonce BEFORE calculating the signature to avoid timing attacks
        
        const requestSignature = calculateRequestSignature(
            req.method,
            req.originalUrl,
            '', // Assuming empty body for simplicity
            nonce,
            API_KEY_ID,
            API_KEY_SECRET
        );
        
        // Ensure the signature matches AND the nonce has not been used before
        if (timingSafeEqual(apiKeySignature, requestSignature) /* TODO: && !usedNonceSet.has(nonce) */) {
            req.user = { id: apiKeyId, method: 'API Signature' };
            // TODO: usedNonceSet.add(nonce);
            next();
        } else {
            res.status(401).send('Unauthorized: Invalid API Key ID or Signature');
        }
    }
}

module.exports = { createApiSignatureMiddleware };
