const { query, toItem, toUser, toPrice, toStore } = require('../db');

module.exports = {};

const ITEM_WITH_USER = `
  SELECT i.*, u.id AS u_id, u.email AS u_email, u.roles AS u_roles
  FROM items i LEFT JOIN users u ON u.id = i.user_id`;

// Item with its creator expanded into userId (like Mongoose populate)
const withUser = (r) => ({
  ...toItem(r),
  userId: r.u_id ? toUser({ id: r.u_id, email: r.u_email, roles: r.u_roles }) : null,
});

// Price row joined with its store (columns prefixed s_)
const PRICE_WITH_STORE = `
  SELECT p.*, s.id AS s_id, s.name AS s_name, s.location AS s_location, s.user_id AS s_user_id
  FROM prices p JOIN stores s ON s.id = p.store_id`;

const storeFrom = (r) => toStore({ id: r.s_id, name: r.s_name, location: r.s_location, user_id: r.s_user_id });

module.exports.getRaw = async (id) => {
  const [row] = await query('SELECT * FROM items WHERE id = ?', [id]);
  return toItem(row) || null;
};

module.exports.create = async (item) => {
  const result = await query(
    'INSERT INTO items (name, description, category, user_id) VALUES (?, ?, ?, ?)',
    [item.name, item.description ?? null, item.category ?? null, item.userId],
  );
  return module.exports.getRaw(result.insertId);
};

module.exports.getAll = async () => {
  const rows = await query(`${ITEM_WITH_USER} ORDER BY i.id`);
  return rows.map(withUser);
};

module.exports.getById = async (id) => {
  const [row] = await query(`${ITEM_WITH_USER} WHERE i.id = ?`, [id]);
  return row ? withUser(row) : null;
};

// [ { item fields, averagePrice, lowPrice, highPrice, priceCount, prices: [price + store] } ]
// or [] when the item has no prices.
module.exports.getPricesForItem = async (id) => {
  const item = await module.exports.getRaw(id);
  if (!item) {
    return [];
  }
  const [stats] = await query(
    `SELECT AVG(price) AS averagePrice, MIN(price) AS lowPrice, MAX(price) AS highPrice,
            COUNT(*) AS priceCount
     FROM prices WHERE item_id = ?`,
    [id],
  );
  if (!stats.priceCount) {
    return [];
  }
  const rows = await query(`${PRICE_WITH_STORE} WHERE p.item_id = ? ORDER BY p.date DESC`, [id]);
  const { userId: _omit, ...itemFields } = item;
  return [{
    ...itemFields,
    averagePrice: Number(stats.averagePrice),
    lowPrice: stats.lowPrice,
    highPrice: stats.highPrice,
    priceCount: stats.priceCount,
    prices: rows.map((r) => ({ ...toPrice(r), store: storeFrom(r) })),
  }];
};

// Cheapest (limit = 1) or priciest (limit = -1) price for an item:
// [ { item fields, price: {price}, store: [store] } ] or []
module.exports.getPriceLimit = async (id, limit) => {
  const item = await module.exports.getRaw(id);
  if (!item) {
    return [];
  }
  const order = limit === -1 ? 'DESC' : 'ASC';
  const [row] = await query(
    `${PRICE_WITH_STORE} WHERE p.item_id = ? ORDER BY p.price ${order}, p.date DESC LIMIT 1`,
    [id],
  );
  if (!row) {
    return [];
  }
  return [{ ...item, price: toPrice(row), store: [storeFrom(row)] }];
};

module.exports.updateItem = async (id, update) => {
  const fields = ['name', 'description', 'category'].filter((f) => update[f] !== undefined);
  if (fields.length) {
    await query(
      `UPDATE items SET ${fields.map((f) => `${f} = ?`).join(', ')} WHERE id = ?`,
      [...fields.map((f) => update[f]), id],
    );
  }
  return module.exports.getRaw(id);
};

module.exports.deleteItem = async (itemId) => {
  const item = await module.exports.getRaw(itemId);
  if (item) {
    await query('DELETE FROM items WHERE id = ?', [itemId]);
  }
  return item;
};
