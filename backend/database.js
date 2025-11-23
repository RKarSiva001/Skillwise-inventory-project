const sqlite3 = require('sqlite3').verbose();

// Connect to database (it will create 'inventory.db' file automatically)
const db = new sqlite3.Database('./inventory.db', (err) => {
  if (err) {
    console.error('Error opening database ' + err.message);
  } else {
    console.log('Connected to the SQLite database.');
  }
});

// Initialize Tables
db.serialize(() => {
  // 1. Products Table
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    brand TEXT,
    category TEXT,
    stock INTEGER DEFAULT 0,
    unit TEXT,
    image TEXT
  )`);

  // 2. Inventory Logs Table (Tracks history)
  db.run(`CREATE TABLE IF NOT EXISTS inventory_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    productId INTEGER,
    oldStock INTEGER,
    newStock INTEGER,
    changedBy TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(productId) REFERENCES products(id)
  )`);
});

module.exports = db;