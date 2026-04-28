// Blightflez - Server
// Run with: node server.js

const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// ==================== AUTH ROUTES ====================

// Register (buyer)
app.post('/api/auth/register', (req, res) => {
    const { email, password, name } = req.body;
    
    if (db.findUserByEmail(email)) {
        return res.status(400).json({ error: 'Email already exists' });
    }
    
    const user = {
        id: generateId(),
        email,
        password,
        name,
        role: 'buyer',
        shopName: null,
        category: null,
        date: new Date().toISOString()
    };
    
    db.addUser(user);
    res.json({ message: 'Registered successfully', user: { id: user.id, email: user.email, name: user.name } });
});

// Register (seller)
app.post('/api/auth/seller-register', (req, res) => {
    const { email, password, shopName, category } = req.body;
    
    if (db.findUserByEmail(email)) {
        return res.status(400).json({ error: 'Email already exists' });
    }
    
    const seller = {
        id: generateId(),
        email,
        password,
        shopName,
        category,
        role: 'seller',
        date: new Date().toISOString()
    };
    
    db.addUser(seller);
    res.json({ message: 'Seller account created', seller: { id: seller.id, email: seller.email, shopName: seller.shopName } });
});

// Login
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    
    const user = db.getAllUsers().find(u => u.email === email && u.password === password);
    
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    res.json({
        message: 'Login successful',
        user: {
            id: user.id,
            email: user.email,
            name: user.name || user.shopName,
            role: user.role
        }
    });
});

// ==================== PRODUCT ROUTES ====================

// Get all products (public)
app.get('/api/products', (req, res) => {
    const products = db.getAllProducts().map(p => {
        const seller = db.findUserById(p.sellerId);
        return {
            ...p,
            seller: seller ? seller.shopName : 'Unknown'
        };
    });
    res.json(products);
});

// Get seller's products
app.get('/api/seller/products', (req, res) => {
    const sellerId = req.headers['x-seller-id'];
    
    if (!sellerId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const sellerProducts = db.getProductsBySeller(sellerId);
    res.json(sellerProducts);
});

// Add product (seller only)
app.post('/api/seller/products', (req, res) => {
    const sellerId = req.headers['x-seller-id'];
    
    if (!sellerId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const { name, description, price, category, image, stock } = req.body;
    
    const product = {
        id: generateId(),
        name,
        description,
        price: parseFloat(price),
        category,
        image,
        stock: parseInt(stock),
        sellerId,
        date: new Date().toISOString()
    };
    
    db.addProduct(product);
    res.json({ message: 'Product added', product });
});

// Update product
app.put('/api/seller/products/:id', (req, res) => {
    const sellerId = req.headers['x-seller-id'];
    const { id } = req.params;
    
    const product = db.findProductById(id);
    
    if (!product || product.sellerId !== sellerId) {
        return res.status(404).json({ error: 'Product not found' });
    }
    
    const updated = db.updateProduct(id, req.body);
    res.json({ message: 'Product updated', product: updated });
});

// Delete product
app.delete('/api/seller/products/:id', (req, res) => {
    const sellerId = req.headers['x-seller-id'];
    const { id } = req.params;
    
    const product = db.findProductById(id);
    
    if (!product || product.sellerId !== sellerId) {
        return res.status(404).json({ error: 'Product not found' });
    }
    
    db.deleteProduct(id);
    res.json({ message: 'Product deleted' });
});

// ==================== ADMIN ROUTES ====================

// Get all users (admin only)
app.get('/api/users', (req, res) => {
    const users = db.getAllUsers().map(u => ({
        id: u.id,
        email: u.email,
        name: u.name,
        shopName: u.shopName,
        category: u.category,
        role: u.role,
        date: u.date
    }));
    res.json(users);
});

// Delete product (admin)
app.delete('/api/admin/products/:id', (req, res) => {
    const { id } = req.params;
    
    if (!db.findProductById(id)) {
        return res.status(404).json({ error: 'Product not found' });
    }
    
    db.deleteProduct(id);
    res.json({ message: 'Product deleted' });
});

// Update product price/stock (admin)
app.put('/api/admin/products/:id', (req, res) => {
    const { id } = req.params;
    
    if (!db.findProductById(id)) {
        return res.status(404).json({ error: 'Product not found' });
    }
    
    const updated = db.updateProduct(id, req.body);
    res.json({ message: 'Product updated', product: updated });
});

// ==================== SERVE FRONTEND ====================

// Serve HTML files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'blightflezmainpage.html'));
});

app.get('/shop', (req, res) => {
    res.sendFile(path.join(__dirname, 'shop.html'));
});

app.get('/info', (req, res) => {
    res.sendFile(path.join(__dirname, 'info.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'signup.html'));
});

app.get('/sell', (req, res) => {
    res.sendFile(path.join(__dirname, 'seller-signup.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'seller-dashboard.html'));
});

app.get('/add-product', (req, res) => {
    res.sendFile(path.join(__dirname, 'add-product.html'));
});

app.get('/my-products', (req, res) => {
    res.sendFile(path.join(__dirname, 'my-products.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Blightflez server running at http://localhost:${PORT}`);
    console.log(`\nAvailable routes:`);
    console.log(`  GET  /api/products          - All products`);
    console.log(`  GET  /api/seller/products   - Seller's products`);
    console.log(`  POST /api/auth/register    - Register buyer`);
    console.log(`  POST /api/auth/seller-register - Register seller`);
    console.log(`  POST /api/auth/login       - Login`);
    console.log(`  POST /api/seller/products  - Add product`);
    console.log(`  PUT  /api/seller/products/:id - Update product`);
    console.log(`  DELETE /api/seller/products/:id - Delete product`);
});