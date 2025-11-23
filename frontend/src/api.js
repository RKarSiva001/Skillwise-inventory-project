import axios from 'axios';

// This URL must match your Backend port (usually 5000)
const API_URL = 'http://localhost:5000/api/products';

// 1. Fetch all products for the table
export const fetchProducts = async () => {
  try {
    const response = await axios.get(API_URL);
    return response.data;
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
};

// 2. Search for products by name
export const searchProducts = async (query) => {
  try {
    const response = await axios.get(`${API_URL}/search?name=${query}`);
    return response.data;
  } catch (error) {
    console.error("Error searching products:", error);
    return [];
  }
};

// 3. Update a product (Inline Edit)
export const updateProduct = async (id, data) => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, data);
    return response.data;
  } catch (error) {
    console.error("Error updating product:", error);
    throw error;
  }
};

// 4. Upload CSV file
export const importProducts = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  try {
    const response = await axios.post(`${API_URL}/import`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    console.error("Error importing file:", error);
    throw error;
  }
};

// 5. Get History logs for a specific product
export const fetchHistory = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}/history`);
    return response.data;
  } catch (error) {
    console.error("Error fetching history:", error);
    return [];
  }
};

// 6. Delete a product
export const deleteProduct = async (id) => {
  try {
    await axios.delete(`${API_URL}/${id}`);
    return true;
  } catch (error) {
    console.error("Error deleting product:", error);
    return false;
  }
};