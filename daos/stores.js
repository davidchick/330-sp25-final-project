const { query, toStore, toUser, toPrice, toItem } = require('../db');

module.exports = {};

const STORE_WITH_USER = `
  SELECT s.*, u.id AS u_id, u.email AS u_email, u.roles AS u_roles
  FROM stores s LEFT JOIN users u ON u.id = s.user_id`;

// Store with its creator expanded into userId (like Mongoose populate)
const withUser = (r) => ({
  ...toStore(r),
  userId: r.u_id ? toUser({ id: r.u_id, email: r.u_email, roles: r.u_roles }) : null,
});

module.exports.getRaw = async (id) => {
  const [row] = await query('SELECT * FROM stores WHERE id = ?', [id]);
  return toStore(row) || null;
};

module.exports.create = async (store) => {
  const result = await query(
    'INSERT INTO stores (name, location, user_id) VALUES (?, ?, ?)',
    [store.name, store.location, store.userId],
  );
  return module.exports.getRaw(result.insertId);
};

module.exports.getAll = async () => {
  const rows = await query(`${STORE_WITH_USER} ORDER BY s.id`);
  return rows.map(withUser);
};

module.exports.getById = async (id) => {
  const [row] = await query(`${STORE_WITH_USER} WHERE s.id = ?`, [id]);
  return row ? withUser(row) : null;
};

// One row per price at this store: { _id, name, location, prices: {price}, items: {item} }
module.exports.getPricesForStore = async (id) => {
  const rows = await query(
    `SELECT s.id AS s_id, s.name AS s_name, s.location AS s_location,
            p.*, i.id AS i_id, i.name AS i_name, i.description AS i_description,
            i.category AS i_category, i.user_id AS i_user_id
     FROM stores s
     JOIN prices p ON p.store_id = s.id
     JOIN items i ON i.id = p.item_id
     WHERE s.id = ?
     ORDER BY p.date DESC`,
    [id],
  );
  return rows.map((r) => ({
    _id: r.s_id,
    name: r.s_name,
    location: r.s_location,
    prices: toPrice(r),
    items: toItem({ id: r.i_id, name: r.i_name, description: r.i_description, category: r.i_category, user_id: r.i_user_id }),
  }));
};

module.exports.updateItem = async (id, update) => {
  const fields = ['name', 'location'].filter((f) => update[f] !== undefined);
  if (fields.length) {
    await query(
      `UPDATE stores SET ${fields.map((f) => `${f} = ?`).join(', ')} WHERE id = ?`,
      [...fields.map((f) => update[f]), id],
    );
  }
  return module.exports.getRaw(id);
};

module.exports.deleteStore = async (storeId) => {
  const store = await module.exports.getRaw(storeId);
  if (store) {
    await query('DELETE FROM stores WHERE id = ?', [storeId]);
  }
  return store;
};
