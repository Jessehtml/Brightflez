// Blightflez - Product Storage System

// Save a new product
function saveProduct(productData) {
    const products = getProducts();
    products.push(productData);
    localStorage.setItem('blightflez_products', JSON.stringify(products));
}

// Get all products
function getProducts() {
    const stored = localStorage.getItem('blightflez_products');
    return stored ? JSON.parse(stored) : [];
}

// Get products by seller
function getSellerProducts(sellerName) {
    const products = getProducts();
    return products.filter(p => p.seller === sellerName);
}

// Delete a product
function deleteProduct(productId) {
    const products = getProducts();
    const filtered = products.filter((p, index) => index !== productId);
    localStorage.setItem('blightflez_products', JSON.stringify(filtered));
}

// Render products in shop
function renderShopProducts() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;
    
    const products = getProducts();
    
    if (products.length === 0) {
        grid.innerHTML = '<p class="empty-state">No products available yet. Be the first to list something!</p>';
        return;
    }
    
    grid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">
                ${product.image ? `<img src="${product.image}" alt="${product.name}">` : 'No Image'}
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-meta">
                    <span class="product-price">$${product.price}</span>
                    <span class="product-seller">by ${product.seller}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Render seller's products
function renderMyProducts() {
    const list = document.getElementById('products-list');
    if (!list) return;
    
    // For demo, use a hardcoded seller name
    const sellerName = 'My Shop';
    const products = getSellerProducts(sellerName);
    
    if (products.length === 0) {
        list.innerHTML = '<p class="empty-state">No products yet. Add your first product to start selling!</p>';
        return;
    }
    
    list.innerHTML = products.map((product, index) => `
        <div class="my-product-card">
            <div class="my-product-image">
                ${product.image ? `<img src="${product.image}" alt="${product.name}">` : 'No Image'}
            </div>
            <div class="my-product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-meta">
                    <span class="product-price">$${product.price}</span>
                    <span class="product-stock">Stock: ${product.stock}</span>
                </div>
            </div>
            <div class="my-product-actions">
                <button class="btn btn-small" onclick="editProduct(${index})">Edit</button>
                <button class="btn btn-small btn-danger" onclick="deleteProduct(${index})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Handle add product form submission
function handleAddProduct(event) {
    event.preventDefault();
    
    const form = event.target;
    const product = {
        name: form['product-name'].value,
        description: form['product-description'].value,
        price: form['product-price'].value,
        category: form['product-category'].value,
        image: form['product-image'].value,
        stock: form['product-stock'].value,
        seller: 'My Shop', // Would come from logged-in user
        date: new Date().toISOString()
    };
    
    saveProduct(product);
    alert('Product added successfully!');
    window.location.href = 'my-products.html';
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    // Render shop products if on shop page
    if (document.getElementById('products-grid')) {
        renderShopProducts();
    }
    
    // Render my products if on my-products page
    if (document.getElementById('products-list')) {
        renderMyProducts();
    }
    
    // Handle add product form
    const addForm = document.getElementById('add-product-form');
    if (addForm) {
        addForm.addEventListener('submit', handleAddProduct);
    }
});