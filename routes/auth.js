const { Router } = require("express");
const router = Router();
const authDAO = require('../daos/auth');
const { authenticateUser, authorizeUser, signToken } = require('../middleware/auth');

// Login
router.post("/login", async (req, res) => {
    try {
        if (!req.body.password || !req.body.email) {
            return res.sendStatus(400);
        }
        const user = await authDAO.login(req.body);
        if (user) {
            return res.status(200).send({ token: signToken(user) });
        } else {
            return res.sendStatus(401);
        }
    } catch (e) {
        return res.status(500).send(e.message);
    }
});

// Update Password
router.put("/password", authenticateUser, async (req, res) => {
    const { password } = req.body;
    if (!password) {
        return res.sendStatus(400);
    }
    await authDAO.changePassword(req.user._id, password);
    return res.sendStatus(200);
});

// Create User
router.post("/signup", async (req, res) => {
    try {
        const user = req.body;
        if (!user.password || !user.email) {
            return res.status(400).send('email and password are required');
        }
        const userExists = await authDAO.findByEmail(user.email);
        if (userExists) {
            return res.sendStatus(409);
        }
        const savedUser = await authDAO.create(user);
        return res.json(savedUser);
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') {
            return res.sendStatus(409);
        }
        return res.status(500).send(e.message);
    }
});

// Admin user can update roles
router.put("/roles", authenticateUser, authorizeUser, async (req, res) => {
    const { userId, roles } = req.body;
    if (!userId || !Array.isArray(roles)) {
        return res.status(400).send('userId and roles are required');
    }
    const updatedUser = await authDAO.updateRoles(userId, roles);
    return res.status(200).json(updatedUser);
});

// Admin user can delete a user
router.delete("/:id", authenticateUser, authorizeUser, async (req, res) => {
    const deletedUser = await authDAO.deleteUser(req.params.id);
    return res.status(200).json(deletedUser);
});

module.exports = router;
