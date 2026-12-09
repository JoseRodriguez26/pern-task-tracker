// Starts the API on your computer (or in Codespaces) with app.listen().
const app = require('./app');

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 API running on http://localhost:${PORT}`));
