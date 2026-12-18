const mysql = require('mysql2/promise');

// Under Jest (NODE_ENV=test) use the MYSQL_TEST_* settings so tests never
// touch the real database.
const prefix = process.env.NODE_ENV === 'test' ? 'MYSQL_TEST_' : 'MYSQL_';
const setting = (name, fallback) => process.env[prefix + name] ?? process.env['MYSQL_' + name] ?? fallback;

let pool;

const getPool = () => {
  if (!pool) {
    pool = mysql.createPool({
      host: setting('HOST', '127.0.0.1'),
      port: Number(setting('PORT', 3306)),
      user: setting('USER'),
      password: setting('PASSWORD'),
      database: setting('DATABASE'),
      connectionLimit: 5,
      decimalNumbers: true, // return DECIMAL prices as numbers, not strings
      timezone: 'Z',
    });
  }
  return pool;
};

const query = async (sql, params) => {
  const [rows] = await getPool().query(sql, params);
  return rows;
};

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    roles VARCHAR(255) NOT NULL DEFAULT 'shopper'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS stores (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    user_id INT UNSIGNED NULL,
    FULLTEXT KEY stores_text (name, location),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS items (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description VARCHAR(1000) NULL,
    category VARCHAR(255) NULL,
    user_id INT UNSIGNED NULL,
    FULLTEXT KEY items_text (name, description, category),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS prices (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    price DECIMAL(10,2) NOT NULL,
    onsale BOOLEAN NOT NULL DEFAULT FALSE,
    date DATETIME(3) NOT NULL,
    store_id INT UNSIGNED NOT NULL,
    item_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NULL,
    KEY prices_item_price (item_id, price),
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
];

const ensureSchema = async () => {
  for (const statement of SCHEMA) {
    await query(statement);
  }
};

const close = async () => {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
};

// Row -> API object mappers. The API keeps the Mongo-era field names
// (_id, userId, storeId, itemId) so the frontend didn't have to change.
const toUser = (r) => r && ({ _id: r.id, email: r.email, roles: r.roles ? r.roles.split(',') : [] });
const toStore = (r) => r && ({ _id: r.id, name: r.name, location: r.location, userId: r.user_id });
const toItem = (r) => r && ({ _id: r.id, name: r.name, description: r.description, category: r.category, userId: r.user_id });
const toPrice = (r) => r && ({
  _id: r.id, price: r.price, onsale: Boolean(r.onsale), date: r.date,
  storeId: r.store_id, itemId: r.item_id, userId: r.user_id,
});

module.exports = { getPool, query, ensureSchema, close, toUser, toStore, toItem, toPrice };
