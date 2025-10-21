#!/usr/bin/env node

const { calculateRequestSignature } = require('../utils');

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length !== 4) {
    console.error('Usage: node sign-request.js <method> <url> <apiKey> <secret>');
    process.exit(1);
}

const [method, url, apiKey, secret] = args;

try {
    const signature = calculateRequestSignature(method, url, '', '', apiKey, secret);
    process.stdout.write(signature + '\n');
    process.exit(0);
} catch (error) {
    console.error('Error creating signature:', error.message);
    process.exit(1);
}
