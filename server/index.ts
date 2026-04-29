import express, { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jwt-simple';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import db from './db';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'explore_menu_super_secret';

// Setup file upload
const uploadDir = path.resolve(process.cwd(), 'public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Middleware: Auth
const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  try {
    const decoded = jwt.decode(token, JWT_SECRET);
    (req as any).user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if ((req as any).user?.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }
  next();
};

// --- AUTHENTICATION ---
router.post('/auth/register', (req: Request, res: Response): void => {
  const { email, password } = req.body;
  try {
    const hash = bcrypt.hashSync(password, 10);
    const stmt = db.prepare('INSERT INTO users (email, password) VALUES (?, ?)');
    const info = stmt.run(email, hash);
    const token = jwt.encode({ id: info.lastInsertRowid, email, role: 'user' }, JWT_SECRET);
    res.json({ token, user: { email, role: 'user' } });
  } catch (err) {
    res.status(400).json({ error: 'Email already exists' });
  }
});

router.post('/auth/login', (req: Request, res: Response): void => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
  if (user && bcrypt.compareSync(password, user.password)) {
    const token = jwt.encode({ id: user.id, email: user.email, role: user.role }, JWT_SECRET);
    res.json({ token, user: { email: user.email, role: user.role } });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

router.post('/auth/admin-login', (req: Request, res: Response): void => {
  const { password } = req.body;
  let user = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@exploremenu.com') as any;
  if (!user && password === 'ME123') {
     // Create one on the fly if somehow missing
     const hash = bcrypt.hashSync('ME123', 10);
     db.prepare('INSERT INTO users (email, password, role) VALUES (?, ?, ?)').run('admin@exploremenu.com', hash, 'admin');
     user = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@exploremenu.com') as any;
  }
  
  if (user && (password === 'ME123' || bcrypt.compareSync(password, user.password))) {
    const token = jwt.encode({ id: user.id, email: user.email, role: user.role }, JWT_SECRET);
    res.json({ token, user: { email: user.email, role: user.role } });
  } else {
    res.status(401).json({ error: 'Invalid admin password' });
  }
});

// --- PRODUCTS ---
router.get('/products', (req: Request, res: Response): void => {
  const products = db.prepare('SELECT * FROM products ORDER BY createdAt DESC').all();
  res.json(products);
});

router.post('/products', requireAuth, requireAdmin, (req: Request, res: Response): void => {
  try {
    const { name, description, price, imageUrl, videoUrl, isLimitedOffer, discount } = req.body;
    const stmt = db.prepare(`
      INSERT INTO products (name, description, price, imageUrl, videoUrl, isLimitedOffer, discount) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(name, description, price, imageUrl, videoUrl, isLimitedOffer ? 1 : 0, discount || 0);
    const newProduct = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(newProduct);
  } catch (err: any) {
    console.error('Error adding product:', err);
    res.status(500).json({ error: err.message });
  }
});

router.put('/products/:id', requireAuth, requireAdmin, (req: Request, res: Response): void => {
  try {
    const { name, description, price, imageUrl, videoUrl, isLimitedOffer, discount } = req.body;
    const stmt = db.prepare(`
      UPDATE products SET name = ?, description = ?, price = ?, imageUrl = ?, videoUrl = ?, isLimitedOffer = ?, discount = ?
      WHERE id = ?
    `);
    stmt.run(name, description, price, imageUrl, videoUrl, isLimitedOffer ? 1 : 0, discount || 0, req.params.id);
    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err: any) {
    console.error('Error updating product:', err);
    res.status(500).json({ error: err.message });
  }
});

router.delete('/products/:id', requireAuth, requireAdmin, (req: Request, res: Response): void => {
  try {
    db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err: any) {
    console.error('Error deleting product:', err);
    res.status(500).json({ error: err.message });
  }
});

// --- UPLOADS ---
router.post('/upload', requireAuth, requireAdmin, upload.single('image'), (req: Request, res: Response): void => {
  if (req.file) {
    res.json({ imageUrl: '/uploads/' + req.file.filename });
  } else {
    res.status(400).json({ error: 'No file uploaded' });
  }
});

// --- ORDERS ---
router.post('/orders', (req: Request, res: Response): void => {
  const { customerName, customerEmail, customerPhone, items, total, paymentReference } = req.body;
  const stmt = db.prepare(`
    INSERT INTO orders (customerName, customerEmail, customerPhone, items, total, paymentReference)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(customerName, customerEmail, customerPhone, JSON.stringify(items), total, paymentReference);
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(order);
});

router.get('/orders', requireAuth, requireAdmin, (req: Request, res: Response): void => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY createdAt DESC').all();
  res.json(orders);
});

router.get('/orders/track/:ref', (req: Request, res: Response): void => {
  const order = db.prepare('SELECT id, customerName, items, total, status, paymentReference, createdAt FROM orders WHERE paymentReference = ?').get(req.params.ref);
  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }
  res.json(order);
});

router.put('/orders/:id/status', requireAuth, requireAdmin, (req: Request, res: Response): void => {
  const { status } = req.body;
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.get('/users', requireAuth, requireAdmin, (req: Request, res: Response): void => {
  const users = db.prepare('SELECT id, email, role, createdAt FROM users ORDER BY createdAt DESC').all();
  res.json(users);
});

export default router;
