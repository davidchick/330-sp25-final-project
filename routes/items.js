const { Router } = require("express");
const router = Router();
const itemsDAO = require('../daos/items');
const { authenticateUser, authorizeUser } = require('../middleware/auth');

// Get all prices by item ID
router.get("/:id/prices", async (req, res) => {
    const prices = await itemsDAO.getPricesForItem(req.params.id);
    return res.status(200).json(prices);
});

// Get limit price by item ID: /items/:id/priciest or /items/:id/cheapest
router.get("/:id/:limit", async (req, res) => {
    const { id, limit } = req.params;
    const onePrice = await itemsDAO.getPriceLimit(id, limit === 'priciest' ? -1 : 1);
    return res.status(200).json(onePrice);
});

// Get by item ID
router.get("/:id", async (req, res) => {
    const oneItem = await itemsDAO.getById(req.params.id);
    return res.status(200).json(oneItem);
});

// Get all items
router.get("/", async (req, res) => {
    const allItems = await itemsDAO.getAll();
    return res.status(200).json(allItems);
});

// Create a new item
router.post("/", authenticateUser, authorizeUser, async (req, res) => {
    const { name, description, category } = req.body;
    if (!name) {
        return res.status(400).send('name is required');
    }
    const createdItem = await itemsDAO.create({ name, description, category, userId: req.user._id });
    return res.status(200).json(createdItem);
});

// Update an item
router.put("/:id", authenticateUser, authorizeUser, async (req, res) => {
    const updatedItem = await itemsDAO.updateItem(req.params.id, req.body);
    return res.status(200).json(updatedItem);
});

// Admin user can delete an item
router.delete("/:id", authenticateUser, authorizeUser, async (req, res) => {
    const deletedItem = await itemsDAO.deleteItem(req.params.id);
    return res.status(200).json(deletedItem);
});

module.exports = router;
