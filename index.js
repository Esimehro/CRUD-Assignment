const express = require('express');
const app = express();
const port = 3000;
const multer = require('multer');

// Middleware to parse JSON request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const upload = multer();

app.get('/', (req, res) => {
  res.send('Hello World!');
});



// In-memory storage
let products = [];
let nextId = 1;

// CREATE A PRODUCT
// POST /api/products
app.post('/api/products', upload.none(), (req, res) => {
  const { name, price, description } = req.body;
    const parsedPrice = Number(price);
  // Validate product details
  if (
 typeof name !== 'string' ||
  name.trim() === '' ||
  price === undefined ||
  String(price).trim() === '' ||
  !Number.isFinite(parsedPrice) ||
  parsedPrice < 0
  ) {
    return res.status(400).json({
      message: 'Valid product name and price are required'
    });
  }

  const newProduct = {
    id: nextId++,
    name: name.trim(),
    price,
    description: description || ''
  };

  products.push(newProduct);

  res.status(201).json({
    message: 'Product created successfully',
    product: newProduct
  });
});

// GET ALL PRODUCTS
// GET /api/products
app.get('/api/products', (req, res) => {
  res.status(200).json(products);
});

// GET PRODUCT BY ID
// GET /api/products/:id
app.get('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      message: 'Invalid product ID'
    });
  }

  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({
      message: 'Product not found'
    });
  }

  res.status(200).json(product);
});

// UPDATE A PRODUCT
// PUT /api/products/:id
app.put('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      message: 'Invalid product ID'
    });
  }

  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({
      message: 'Product not found'
    });
  }

  const { name, price, description } = req.body;

  // Validate provided fields
  if (
    name !== undefined &&
    (typeof name !== 'string' || name.trim() === '')
  ) {
    return res.status(400).json({
      message: 'Product name must be a non-empty string'
    });
  }

  if (
    price !== undefined &&
    (typeof price !== 'number' ||
      !Number.isFinite(price) ||
      price < 0)
  ) {
    return res.status(400).json({
      message: 'Price must be a valid non-negative number'
    });
  }

  if (
    description !== undefined &&
    typeof description !== 'string'
  ) {
    return res.status(400).json({
      message: 'Description must be a string'
    });
  }

  // Update only fields provided in the request
  if (name !== undefined) {
    product.name = name.trim();
  }

  if (price !== undefined) {
    product.price = price;
  }

  if (description !== undefined) {
    product.description = description;
  }

  res.status(200).json({
    message: 'Product updated successfully',
    product
  });
});

// DELETE A PRODUCT
// DELETE /api/products/:id
app.delete('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      message: 'Invalid product ID'
    });
  }

  const index = products.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: 'Product not found'
    });
  }

  products.splice(index, 1);

  res.status(200).json({
    message: 'Product deleted successfully'
  });
});

// ROOT ROUTE
app.get('/', (req, res) => {
  res.send('Product CRUD API is running');
});

// START SERVER
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});