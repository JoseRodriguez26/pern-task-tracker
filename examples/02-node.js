// 02 · Node.js: the "N" in PERN
// Node runs JavaScript outside the browser. Run with:  node examples/02-node.js

// Built-in modules: no install needed
const fs = require('fs');
const path = require('path');

// 1. Plain JavaScript works the same as in the browser
const tasks = ['Learn SQL', 'Build an API', 'Make a React UI'];
tasks.forEach((task, i) => console.log(`${i + 1}. ${task}`));

// 2. Node can read and write files (a browser can't)
const file = path.join(__dirname, 'notes.txt');
fs.writeFileSync(file, 'Hello from Node!\n');
console.log('File says:', fs.readFileSync(file, 'utf8').trim());

// 3. Async code with async/await (you'll use this for database calls)
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function main() {
  console.log('Waiting 1 second...');
  await wait(1000);
  console.log('Done!');
  fs.unlinkSync(file); // clean up
}
main();

// 4. process.env holds environment variables (secrets like DATABASE_URL live here)
console.log('PORT is', process.env.PORT || 'not set');
