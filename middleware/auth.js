const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? null : 'dev-only-secret');
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production');
}

const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.sendStatus(401);
  }
  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.sendStatus(401);
  }
};

const authorizeUser = (req, res, next) => {
  if (req.user.roles.includes('admin')) {
    return next();
  }
  return res.sendStatus(403);
};

const signToken = (user) => jwt.sign(
  { email: user.email, _id: user._id, roles: user.roles },
  JWT_SECRET,
  { expiresIn: '30m' },
);

module.exports = { authenticateUser, authorizeUser, signToken };
