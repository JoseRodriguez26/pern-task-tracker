// 03 · Express: the "E" in PERN
// Express is a Node library for building web servers / APIs.
// Run with:  cd server && npm install && node ../examples/03-express.js
// Then open http://localhost:3000/api/hello

const express = require('../server/node_modules/express');
const app = express();
app.use(express.json()); // lets us read JSON request bodies

// Fake in-memory "database" (the real app uses Postgres instead)
let books = [{ id: 1, title: 'Eloquent JavaScript' }];

// GET: read data
app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from Express!' });
});

app.get('/api/books', (req, res) => {
  res.json(books);
});

// Route parameter: /api/books/1
app.get('/api/books/:id', (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'Not found' });
  res.json(book);
});

// POST: create data from the request body
app.post('/api/books', (req, res) => {
  const book = { id: books.length + 1, title: req.body.title };
  books.push(book);
  res.status(201).json(book);
});

app.listen(3000, () => console.log('Listening on http://localhost:3000'));
