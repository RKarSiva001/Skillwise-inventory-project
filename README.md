📦 Skillwise Inventory Management System

A Full Stack Product Inventory Management System built with React, Node.js, and SQLite. This application allows users to manage stock, track inventory history, and perform bulk operations via CSV.

🚀 Live Demo

Frontend: [Link to your Netlify/Vercel URL]

Backend: [Link to your Render/Railway URL]

✨ Key Features

📦 Product Management: View, search, and filter products by category.

📝 Inline Editing: Edit product details directly in the table with optimistic updates.

📂 Bulk Operations: Import products via CSV and export current inventory to CSV.

🕒 History Tracking: Tracks every stock change (Old Stock → New Stock, Timestamp, User).

🗑️ Deletion: Remove obsolete products with confirmation.

🎨 UX/UI: Clean, responsive interface with status color coding (In Stock/Out of Stock).

🛠️ Tech Stack

Frontend: React.js, Vite, Axios, Lucide-React (Icons), CSS3.

Backend: Node.js, Express.js, Multer (File Uploads).

Database: SQLite (Serverless, file-based database).

⚙️ Setup & Installation

Follow these steps to run the project locally.

1. Clone the Repository

git clone <your-github-repo-link>
cd skillwise-inventory


2. Backend Setup (Server)

The backend runs on port 5000 and handles the SQLite database.

cd server
npm install        # Install Express, SQLite3, Multer
node server.js     # Start the server


Output should say: "Server running on http://localhost:5000"

3. Frontend Setup (Client)

Open a new terminal. The frontend runs on Vite (usually port 5173).

cd client
npm install        # Install React, Axios
npm run dev        # Start the development server


Open your browser to the URL shown (e.g., http://localhost:5173)

🔌 API Endpoints

Method

Endpoint

Description

GET

/api/products

Fetch all products.

GET

/api/products/search?name=xyz

Search products by name.

POST

/api/products/import

Upload CSV to bulk add products.

GET

/api/products/export

Download inventory as CSV.

PUT

/api/products/:id

Update product details (Triggers History Log).

DELETE

/api/products/:id

Delete a product.

GET

/api/products/:id/history

Get inventory change logs.

📂 Project Structure

skillwise-inventory/
├── client/                 # Frontend (React + Vite)
│   ├── src/
│   │   ├── api.js          # Centralized API calls
│   │   ├── App.jsx         # Main UI Logic
│   │   ├── HistoryPanel.jsx # Sidebar component
│   │   └── App.css         # Styling
├── server/                 # Backend (Node + Express)
│   ├── uploads/            # Temp storage for CSVs
│   ├── database.js         # SQLite connection & Schema
│   └── server.js           # API Routes & Logic
└── README.md               # Documentation


🧪 Testing CSV Import

To test the import feature, create a .csv file with these headers:

name,brand,category,stock
Gaming Mouse,Logitech,Electronics,15
Office Chair,IKEA,Furniture,5
Monitor,Dell,Electronics,0


🛡️ License

This project was developed for the Skillwise Full Stack Assignment.
