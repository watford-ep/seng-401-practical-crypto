const express = require('express');

const { createBasicAuthMiddleware } = require('./basic-auth');
const { createApiKeyMiddleware } = require('./api-key');
const { createApiSignatureMiddleware } = require('./api-signature');
const { createOAuth2ServerMiddleware, createJwtAuthMiddleware } = require('./jwt');

const { randomNonce } = require('./utils');

const API_USERNAME = process.env.API_USERNAME || 'user';
const API_PASSWORD_SALT = process.env.API_PASSWORD_SALT || randomNonce(32);
const API_PASSWORD = process.env.API_PASSWORD || 'password';
const API_KEY_ID = process.env.API_KEY_ID || 'key-id';
const API_KEY_SECRET = process.env.API_KEY_SECRET || 'key-secret';
const JWT_CLIENT_ID = process.env.JWT_CLIENT_ID || 'jwt-client-id';
const JWT_CLIENT_SECRET = process.env.JWT_CLIENT_SECRET || 'jwt-client-secret';
const JWT_SECRET = process.env.JWT_SECRET || 'jwt-secret';

const app = express();

app.use(express.urlencoded({ extended: true }));

app.get('/', (_, res) => {
  res.send('Hello, World!');
});

//
// HTTP Basic Authentication Middleware Example
//

app.use('/basic-auth', createBasicAuthMiddleware({
    username: API_USERNAME,
    password: API_PASSWORD,
    passwordSalt: API_PASSWORD_SALT,
}));
app.get('/basic-auth/secured', (req, res) => {
  res.send(`This is a secured API endpoint using ${req.user.method}: ${req.user.id}`);
});

//
// API Key Middleware Example
//

app.use('/api-key', createApiKeyMiddleware({
    apiKeySecret: API_KEY_SECRET,
}));
app.get('/api-key/secured', (req, res) => {
  res.send(`This is a secured API endpoint using ${req.user.method}: ${req.user.id}`);
});

//
// API Signature Middleware Example
// 

app.use('/api-signature', createApiSignatureMiddleware({
    apiKeyId: API_KEY_ID,
    apiKeySecret: API_KEY_SECRET,
}));
app.get('/api-signature/secured', (req, res) => {
  res.send(`This is a secured API endpoint using ${req.user.method}: ${req.user.id}`);
});

//
// OAuth2 / JWT Middleware Example
//
app.use(createOAuth2ServerMiddleware({
    clientId: JWT_CLIENT_ID,
    clientSecret: JWT_CLIENT_SECRET,
    jwtSecret: JWT_SECRET,
}))

app.use('/jwt', createJwtAuthMiddleware({
    jwtSecret: JWT_SECRET,
}));
app.get('/jwt/secured', (req, res) => {
  res.send(`This is a secured API endpoint using ${req.user.method}: ${req.user.name} (${req.user.sub})`);
});

module.exports = app;
