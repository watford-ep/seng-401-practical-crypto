const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const https = require('node:https');

const app = require('./app');
const { createRedirectApp } = require('./redirect');

const HTTP_PORT = process.env.HTTP_PORT || 8000;
const HTTPS_PORT = process.env.HTTPS_PORT || 8443;

const serverOptions = {
    cert: fs.readFileSync(path.join(__dirname, 'certs', 'server.crt')),
    key: fs.readFileSync(path.join(__dirname, 'certs', 'server.key')),
};

const server = https.Server(serverOptions, app);

server.listen(HTTPS_PORT, () => {
  console.log(`Secure server is running on port ${HTTPS_PORT}`);
});

const httpServer = http.Server(createRedirectApp(HTTPS_PORT));

httpServer.listen(HTTP_PORT, () => {
  console.log(`HTTP-to-HTTPS redirection server is running on port ${HTTP_PORT}`);
});
