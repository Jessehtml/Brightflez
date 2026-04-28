// Blightflez - Simple JSON Database
const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, 'data');

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
}

// File paths
const USERS_FILE = path.join(DB_DIR, 'users.json');
const PRODUCTS_FILE = path.join(DB_DIR, 'products.json');

// Helper: Read JSON file
function readJSON(filePath) {
    try {
        if (fs.existsSync(filePath)) {
            const data = fs.readFileSync(filePath, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error(`Error reading ${filePath}:`, error);
    }
    return [];
}

// Helper: Write JSON file
function writeJSON(filePath, data) {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error(`Error writing ${filePath}:`, error);
        return false;
    }
}

// ==================== USER OPERATIONS ====================

function getAllUsers() {
    return readJSON(USERS_FILE);
}

function saveUsers(users) {
    return writeJSON(USERS_FILE, users);
}

function findUserByEmail(email) {
    const users = getAllUsers();
    return users.find(u => u.email === email);
}

function findUserById(id) {
    const users = getAllUsers();
    return users.find(u => u.id === id);
}

function addUser(user) {
    const users = getAllUsers();
    users.push(user);
    saveUsers(users);
    return user;
}

function updateUser(id, updates) {
    const users = getAllUsers();
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
        users[index] = { ...users[index], ...updates };
        saveUsers(users);
        return users[index];
    }
    return null;
}

function deleteUser(id) {
    const users = getAllUsers();
    const filtered = users.filter(u => u.id !== id);
    saveUsers(filtered);
}

// ==================== PRODUCT OPERATIONS ====================

function getAllProducts() {
    return readJSON(PRODUCTS_FILE);
}

function saveProducts(products) {
    return writeJSON(PRODUCTS_FILE, products);
}

function findProductById(id) {
    const products = getAllProducts();
    return products.find(p => p.id === id);
}

function addProduct(product) {
    const products = getAllProducts();
    products.push(product);
    saveProducts(products);
    return product;
}

function updateProduct(id, updates) {
    const products = getAllProducts();
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
        products[index] = { ...products[index], ...updates };
        saveProducts(products);
        return products[index];
    }
    return null;
}

function deleteProduct(id) {
    const products = getAllProducts();
    const filtered = products.filter(p => p.id !== id);
    saveProducts(filtered);
}

function getProductsBySeller(sellerId) {
    const products = getAllProducts();
    return products.filter(p => p.sellerId === sellerId);
}

// Export functions
module.exports = {
    // Users
    getAllUsers,
    findUserByEmail,
    findUserById,
    addUser,
    updateUser,
    deleteUser,
    // Products
    getAllProducts,
    findProductById,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductsBySeller
};