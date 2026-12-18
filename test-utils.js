require('dotenv').config();
const db = require("./db");

module.exports = {};

module.exports.connectDB = async () => {
  await db.ensureSchema();
};

module.exports.stopDB = async () => {
  await db.close();
};

module.exports.clearDB = async () => {
  const conn = await db.getPool().getConnection();
  try {
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const table of ['prices', 'items', 'stores', 'users']) {
      await conn.query(`TRUNCATE TABLE ${table}`);
    }
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
  } finally {
    conn.release();
  }
};

module.exports.query = db.query;

module.exports.count = async (table) => {
  const [{ count }] = await db.query(`SELECT COUNT(*) AS count FROM ${table}`);
  return count;
};
