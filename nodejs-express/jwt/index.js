const { Router } = require('express');

const { timingSafeEqual, generateJwtToken, verifyJwtToken } = require('../utils');

function createOAuth2ServerMiddleware(options) {
    const router = Router();

    router.get('/.well-known/jwks.json', (_, res) => {
        // TODO: use ECC and provide real keys
        res.json({ keys: [] });
    });

    router.post('/token', (req, res) => {
        console.log('Received OAuth2 token request:', req.body);
        const grantType = req.body.grant_type;
        const clientId = req.body.client_id;
        const clientSecret = req.body.client_secret;

        if (grantType !== 'client_credentials') {
            return res.status(400).json({ error: 'unsupported_grant_type' });
        }

        if (!clientId || !clientSecret) {
            return res.status(400).json({ error: 'invalid_client' });
        }

        if (!timingSafeEqual(`${clientId}\n${clientSecret}`, `${options.clientId}\n${options.clientSecret}`)) {
            return res.status(401).json({ error: 'invalid_client' });
        }

        generateJwtToken(
            { sub: clientId.toString(), name: 'JWT User' },
            options.jwtSecret,
            req.hostname,
            clientId.toString(),
            '30s'
        ).then((jwt) => {
            return res.status(200).json({ access_token: jwt, token_type: 'Bearer', expires_in: 30 });
        }).catch((err) => {
            console.error('Error generating JWT:', err);
            return res.status(500).json({ error: 'server_error' });
        });
    });

    return router;
}

function createJwtAuthMiddleware(options) {
    return (req, res, next) => {
        const authHeader = req.headers['authorization'];
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).send('Unauthorized: Missing or invalid Authorization header');
        }

        const token = authHeader.split(' ')[1];

        verifyJwtToken(token, options.jwtSecret, req.hostname)
            .then((decoded) => {
                req.user = decoded;
                next();
            })
            .catch((err) => {
                console.error('Error verifying JWT:', err);
                return res.status(401).json({ error: 'invalid_token' });
            });
    };
}

module.exports = { createOAuth2ServerMiddleware, createJwtAuthMiddleware };
