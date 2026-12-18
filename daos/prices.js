const { query, toPrice, toItem, toStore } = require('../db');

module.exports = {};

module.exports.getById = async (id) => {
  const [row] = await query('SELECT * FROM prices WHERE id = ?', [id]);
  return toPrice(row) || null;
};

module.exports.create = async (price) => {
  const result = await query(
    `INSERT INTO prices (price, onsale, date, store_id, item_id, user_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [price.price, price.onsale, price.date, price.storeId, price.itemId, price.userId],
  );
  return module.exports.getById(result.insertId);
};

// All prices with itemId and storeId expanded (like Mongoose populate)
module.exports.getAll = async () => {
  const rows = await query(
    `SELECT p.*,
            i.id AS i_id, i.name AS i_name, i.description AS i_description,
            i.category AS i_category, i.user_id AS i_user_id,
            s.id AS s_id, s.name AS s_name, s.location AS s_location, s.user_id AS s_user_id
     FROM prices p
     JOIN items i ON i.id = p.item_id
     JOIN stores s ON s.id = p.store_id
     ORDER BY p.id`,
  );
  return rows.map((r) => ({
    ...toPrice(r),
    itemId: toItem({ id: r.i_id, name: r.i_name, description: r.i_description, category: r.i_category, user_id: r.i_user_id }),
    storeId: toStore({ id: r.s_id, name: r.s_name, location: r.s_location, user_id: r.s_user_id }),
  }));
};

const COLUMNS = { price: 'price', onsale: 'onsale', date: 'date', storeId: 'store_id', itemId: 'item_id' };

module.exports.updateItem = async (id, update) => {
  const fields = Object.keys(COLUMNS).filter((f) => update[f] !== undefined);
  if (fields.length) {
    await query(
      `UPDATE prices SET ${fields.map((f) => `${COLUMNS[f]} = ?`).join(', ')} WHERE id = ?`,
      [...fields.map((f) => update[f]), id],
    );
  }
  return module.exports.getById(id);
};

module.exports.deletePrice = async (priceId) => {
  const price = await module.exports.getById(priceId);
  if (price) {
    await query('DELETE FROM prices WHERE id = ?', [priceId]);
  }
  return price;
};
