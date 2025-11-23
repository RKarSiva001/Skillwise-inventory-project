const express = require('express');
const cors = require('cors');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const db = require('./database');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors()); // Allow Frontend to talk to Backend
app.use(express.json()); // Parse JSON bodies

// File Upload Setup (for CSV Import)
const upload = multer({ dest: 'uploads/' });

// --- API ROUTES ---

// 1. Get All Products
app.get('/api/products', (req, res) => {
  db.all("SELECT * FROM products ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json(rows);
  });
});

// 2. Search Products
app.get('/api/products/search', (req, res) => {
  const query = req.query.name;
  db.all("SELECT * FROM products WHERE name LIKE ?", [`%${query}%`], (err, rows) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json(rows);
  });
});

// 3. Update Product (Inline Edit + History Log)
app.put('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const { name, brand, stock, category } = req.body;

  // First, get the OLD stock for history
  db.get("SELECT stock FROM products WHERE id = ?", [id], (err, product) => {
    if (err || !product) return res.status(404).json({ error: "Product not found" });

    const oldStock = product.stock;
    const newStock = parseInt(stock);

    // Update the Product
    const sql = `UPDATE products SET name = ?, brand = ?, stock = ?, category = ? WHERE id = ?`;
    db.run(sql, [name, brand, newStock, category, id], function(err) {
      if (err) return res.status(400).json({ error: err.message });

      // If stock changed, Log it!
      if (oldStock !== newStock) {
        db.run(
          `INSERT INTO inventory_logs (productId, oldStock, newStock, changedBy) VALUES (?, ?, ?, ?)`,
          [id, oldStock, newStock, 'Admin'] // 'Admin' is hardcoded for now
        );
      }

      res.json({ message: "Updated successfully", changes: this.changes });
    });
  });
});

// 4. Get History for a Product
app.get('/api/products/:id/history', (req, res) => {
  db.all(
    "SELECT * FROM inventory_logs WHERE productId = ? ORDER BY timestamp DESC", 
    [req.params.id], 
    (err, rows) => {
      if (err) return res.status(400).json({ error: err.message });
      res.json(rows);
    }
  );
});

// 5. Import CSV
app.post('/api/products/import', upload.single('file'), (req, res) => {
  const results = [];
  let added = 0;
  let skipped = 0;

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', () => {
      // Process each row
      const insertStmt = db.prepare("INSERT OR IGNORE INTO products (name, brand, category, stock, unit) VALUES (?, ?, ?, ?, ?)");
      
      results.forEach((row) => {
        // Simple validation: must have a name
        if (row.name) {
          insertStmt.run(
            row.name, 
            row.brand || 'Generic', 
            row.category || 'Uncategorized', 
            row.stock || 0, 
            row.unit || 'pcs',
            function(err) {
              if (this.changes > 0) added++;
              else skipped++;
            }
          );
        }
      });
      
      insertStmt.finalize();
      fs.unlinkSync(req.file.path); // Delete temp file
      
      // Give DB a moment to finish inserts
      setTimeout(() => {
        res.json({ message: "Import processed", added, skipped });
      }, 1000);
    });
});

// 6. Export CSV
app.get('/api/products/export', (req, res) => {
  db.all("SELECT * FROM products", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    // Manually build CSV string
    const headers = ['id', 'name', 'brand', 'category', 'stock', 'unit'];
    const csvRows = rows.map(row => 
      headers.map(fieldName => JSON.stringify(row[fieldName] || '')).join(',')
    );
    
    const csvString = headers.join(',') + '\n' + csvRows.join('\n');

    res.header('Content-Type', 'text/csv');
    res.attachment('inventory_export.csv');
    res.send(csvString);
  });
});

// 7. Delete Product (Add this new route)
app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM products WHERE id = ?", [id], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: "Deleted successfully" });
  });
});


// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});