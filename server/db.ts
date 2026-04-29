import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';
import fs from 'fs';

// Ensure data directory exists
const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

const dbPath = path.resolve(dataDir, 'database.db');
const db = new Database(dbPath);

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    imageUrl TEXT,
    videoUrl TEXT,
    stock INTEGER DEFAULT 10,
    isLimitedOffer BOOLEAN DEFAULT 0,
    discount REAL DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    customerName TEXT NOT NULL,
    customerEmail TEXT NOT NULL,
    customerPhone TEXT NOT NULL,
    items TEXT NOT NULL,
    total REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    paymentReference TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Insert admin user if not exists
const checkAdmin = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@exploremenu.com');
if (!checkAdmin) {
  const hash = bcrypt.hashSync('ME123', 10);
  db.prepare('INSERT INTO users (email, password, role) VALUES (?, ?, ?)').run('admin@exploremenu.com', hash, 'admin');
}

// Check if products are empty, if so, seed some defaults
const productCount = db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number };
if (productCount.c === 0) {
  const initialProducts = [
    { name: '24k', price: 12000, desc: 'Premium 24k luxury fragrance', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 1 },
    { name: 'Rigg', price: 8500, desc: 'Fresh and energetic', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 0 },
    { name: 'Smart Collection', price: 9000, desc: 'Smart choice for everyday', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 0 },
    { name: 'Incidence', price: 11000, desc: 'Captivating incidence', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 0 },
    { name: 'Explore', price: 15000, desc: 'Signature Explore Menu perfume', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 1 },
    { name: 'Eskoda', price: 10500, desc: 'Exquisite Eskoda blend', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 0 },
    { name: 'Chairman', price: 18000, desc: 'For the boss', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 1 },
    { name: 'Cool Breeze', price: 7000, desc: 'Refreshing all day', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 0 },
    { name: 'Pure Love', price: 14000, desc: 'Romantic and sweet', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 1 },
    { name: 'Mousouf', price: 16000, desc: 'Classic Arabian scent', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 0 },
    { name: 'Maker', price: 13500, desc: 'Crafted for makers', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 0 },
    { name: 'Passion', price: 12500, desc: 'Unleash your passion', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 0 },
    { name: 'Techno', price: 9500, desc: 'Modern and vibrant', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80', isLimitedOffer: 0 },
  ];

  const insertProduct = db.prepare('INSERT INTO products (name, price, description, imageUrl, isLimitedOffer) VALUES (?, ?, ?, ?, ?)');
  const insertMany = db.transaction((prods) => {
    for (const p of prods) {
      insertProduct.run(p.name, p.price, p.desc, p.img, p.isLimitedOffer);
    }
  });
  insertMany(initialProducts);
}

export default db;
