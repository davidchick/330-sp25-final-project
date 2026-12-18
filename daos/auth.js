const bcrypt = require('bcryptjs');
const { query, toUser } = require('../db');

module.exports = {};

const SALT_ROUNDS = 10;

module.exports.findByEmail = async (email) => {
  const [row] = await query('SELECT * FROM users WHERE email = ?', [email]);
  return toUser(row);
};

module.exports.findById = async (userId) => {
  const [row] = await query('SELECT * FROM users WHERE id = ?', [userId]);
  return toUser(row);
};

module.exports.login = async (user) => {
  const [row] = await query('SELECT * FROM users WHERE email = ?', [user.email]);
  if (!row) {
    return undefined;
  }
  const hasValidPassword = await bcrypt.compare(user.password, row.password);
  return hasValidPassword ? toUser(row) : undefined;
};

module.exports.create = async (userData) => {
  // first user automatically gets admin
  const [{ count }] = await query('SELECT COUNT(*) AS count FROM users');
  const roles = count === 0 ? ['shopper', 'admin'] : ['shopper'];

  const hashedPassword = await bcrypt.hash(userData.password, SALT_ROUNDS);
  const result = await query(
    'INSERT INTO users (email, password, roles) VALUES (?, ?, ?)',
    [userData.email, hashedPassword, roles.join(',')],
  );
  return { _id: result.insertId, email: userData.email, roles };
};

module.exports.changePassword = async (userId, newPassword) => {
  const newPasswordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await query('UPDATE users SET password = ? WHERE id = ?', [newPasswordHash, userId]);
  return true;
};

module.exports.updateRoles = async (userId, roles) => {
  await query('UPDATE users SET roles = ? WHERE id = ?', [roles.join(','), userId]);
  return module.exports.findById(userId);
};

module.exports.deleteUser = async (userId) => {
  const user = await module.exports.findById(userId);
  if (user) {
    await query('DELETE FROM users WHERE id = ?', [userId]);
  }
  return user;
};
