const { Router } = require("express");
const router = Router();
const storesDAO = require('../daos/stores');
const { authenticateUser, authorizeUser } = require('../middleware/auth');

// Get by store ID
router.get("/:id", async (req, res) => {
    const oneStore = await storesDAO.getById(req.params.id);
    return res.status(200).json(oneStore);
});

// Get all stores
router.get("/", async (req, res) => {
    const allStores = await storesDAO.getAll();
    return res.status(200).json(allStores);
});

// Get all prices for a given store by store ID
router.get("/:id/prices", async (req, res) => {
    const prices = await storesDAO.getPricesForStore(req.params.id);
    return res.status(200).json(prices);
});

// Create a new store
router.post("/", authenticateUser, authorizeUser, async (req, res) => {
    const { name, location } = req.body;
    if (!name || !location) {
        return res.status(400).send('name and location are required');
    }
    const createdStore = await storesDAO.create({ name, location, userId: req.user._id });
    return res.status(200).json(createdStore);
});

// Update a store
router.put("/:id", authenticateUser, authorizeUser, async (req, res) => {
    const updatedStore = await storesDAO.updateItem(req.params.id, req.body);
    return res.status(200).json(updatedStore);
});

// Admin user can delete a store
router.delete("/:id", authenticateUser, authorizeUser, async (req, res) => {
    const deletedStore = await storesDAO.deleteStore(req.params.id);
    return res.status(200).json(deletedStore);
});

module.exports = router;
