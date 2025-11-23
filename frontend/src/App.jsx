import React, { useState, useEffect } from 'react';
// Added 'Trash' icon and 'deleteProduct' function
import { fetchProducts, searchProducts, updateProduct, importProducts, deleteProduct } from './api';
import HistoryPanel from './HistoryPanel';
import { Search, Upload, Download, Save, X, Edit2, Trash } from 'lucide-react';
import './App.css'; 

function App() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  // NEW: State for Category Filter
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProductId, setSelectedProductId] = useState(null); 
  
  const [editId, setEditId] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await fetchProducts();
    setProducts(data);
  };

  const handleSearch = async (e) => {
    const val = e.target.value;
    setSearch(val);
    if (val.length > 2) {
      const results = await searchProducts(val);
      setProducts(results);
    } else if (val.length === 0) {
      loadData();
    }
  };

  // NEW: Delete Function
  const handleDelete = async (e, id) => {
    e.stopPropagation(); // Don't trigger the row click
    if (window.confirm("Are you sure you want to delete this product?")) {
      await deleteProduct(id);
      loadData(); // Refresh table
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await importProducts(file);
      alert('Import Successful!');
      loadData();
    } catch (error) {
      alert('Import Failed.');
    }
  };

  const handleEditClick = (product) => {
    setEditId(product.id);
    setEditFormData(product);
  };

  const handleEditChange = (e) => {
    setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const updatedProducts = products.map((p) => (p.id === editId ? editFormData : p));
      setProducts(updatedProducts);
      setEditId(null); 
      await updateProduct(editId, editFormData);
    } catch (error) {
      alert("Failed to save changes");
      loadData(); 
    }
  };

  // NEW: Filter Logic (Runs locally on the fetched data)
  const filteredProducts = products.filter(product => {
    if (selectedCategory === 'All') return true;
    return product.category === selectedCategory;
  });

  // NEW: Extract unique categories dynamically from data
  const categories = ['All', ...new Set(products.map(p => p.category || 'Uncategorized'))];

  return (
    <div className="container">
      <header className="header">
        <h1>Inventory Manager</h1>
        <div className="actions">
          
          {/* NEW: Category Dropdown */}
          <select 
            value={selectedCategory} 
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
          >
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>

          <div className="search-box">
            <Search size={18} color="#666" />
            <input 
              type="text" 
              placeholder="Search..." 
              value={search} 
              onChange={handleSearch} 
            />
          </div>
          
          <label className="btn btn-primary">
            <Upload size={18} /> Import
            <input type="file" hidden onChange={handleFileUpload} accept=".csv" />
          </label>

          <a href="http://localhost:5000/api/products/export" className="btn btn-secondary">
            <Download size={18} /> Export
          </a>
        </div>
      </header>

      <table className="product-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Brand</th>
            <th>Category</th>
            <th>Stock</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {/* Changed 'products.map' to 'filteredProducts.map' */}
          {filteredProducts.map((product) => (
            <tr 
              key={product.id} 
              onClick={() => setSelectedProductId(product.id)} 
            >
              <td>
                {editId === product.id ? (
                  <input name="name" value={editFormData.name} onChange={handleEditChange} onClick={(e) => e.stopPropagation()}/>
                ) : product.name}
              </td>
              <td>
                {editId === product.id ? (
                  <input name="brand" value={editFormData.brand} onChange={handleEditChange} onClick={(e) => e.stopPropagation()}/>
                ) : product.brand}
              </td>
              <td>{product.category}</td>
              <td>
                {editId === product.id ? (
                  <input type="number" name="stock" value={editFormData.stock} onChange={handleEditChange} onClick={(e) => e.stopPropagation()}/>
                ) : product.stock}
              </td>
              <td>
                <span className={`status-badge ${product.stock > 0 ? 'in-stock' : 'out-stock'}`}>
                  {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                </span>
              </td>
              <td onClick={(e) => e.stopPropagation()}>
                {editId === product.id ? (
                  <>
                    <button onClick={handleSave} className="icon-btn save"><Save size={18}/></button>
                    <button onClick={() => setEditId(null)} className="icon-btn cancel"><X size={18}/></button>
                  </>
                ) : (
                  <>
                    <button onClick={() => handleEditClick(product)} className="icon-btn"><Edit2 size={18}/></button>
                    {/* NEW: Delete Button */}
                    <button onClick={(e) => handleDelete(e, product.id)} className="icon-btn cancel" style={{marginLeft: '10px'}}>
                        <Trash size={18}/>
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedProductId && (
        <HistoryPanel 
          productId={selectedProductId} 
          onClose={() => setSelectedProductId(null)} 
        />
      )}
    </div>
  );
}

export default App;