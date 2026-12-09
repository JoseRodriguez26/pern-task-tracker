// Vercel turns every file in /api into a serverless function.
// This one runs our whole Express app; vercel.json sends every /api/* request here.
module.exports = require('../server/app');
