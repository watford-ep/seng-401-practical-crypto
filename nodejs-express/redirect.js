const express = require('express');

/**
 * Creates an Express application that redirects HTTP requests to HTTPS.
 * @param {Number} httpsPort The HTTPS port being used.
 * @returns {import('express').Express} The Express application.
 */
function createRedirectApp(httpsPort) {
    const app = express();

    app.use((req, res, next) => {
        if (!req.secure) {
            return res.redirect(`https://${req.headers.host}:${httpsPort}${req.url}`);
        }
        next();
    });

    return app;
}

module.exports = { createRedirectApp };
