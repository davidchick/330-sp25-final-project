const { Router } = require("express");
const router = Router();
const pricesDAO = require('../daos/prices');
const { authenticateUser, authorizeUser } = require('../middleware/auth');

// The frontend form posts strings ("4.99", "true"); coerce them.
const toBool = (v) => v === true || v === 'true';

// Get by price ID
router.get("/:id", async (req, res) => {
    const onePrice = await pricesDAO.getById(req.params.id);
    return res.status(200).json(onePrice);
});

// Get all prices
router.get("/", async (req, res) => {
    const allPrices = await pricesDAO.getAll();
    return res.status(200).json(allPrices);
});

// Create a new price
router.post("/", authenticateUser, authorizeUser, async (req, res) => {
    const { price, onsale, storeId, itemId } = req.body;
    if (!price || isNaN(Number(price)) || !storeId || !itemId) {
        return res.status(400).send('price, storeId and itemId are required');
    }
    try {
        const createdPrice = await pricesDAO.create({
            price: Number(price),
            onsale: toBool(onsale),
            storeId,
            itemId,
            userId: req.user._id,
            date: new Date(),
        });
        return res.status(200).json(createdPrice);
    } catch (e) {
        if (e.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).send('storeId or itemId does not exist');
        }
        throw e;
    }
});

// Update a price
router.put("/:id", authenticateUser, authorizeUser, async (req, res) => {
    const update = { ...req.body };
    if (update.onsale !== undefined) update.onsale = toBool(update.onsale);
    if (update.date !== undefined) update.date = new Date(update.date);
    const updatedPrice = await pricesDAO.updateItem(req.params.id, update);
    return res.status(200).json(updatedPrice);
});

// Admin user can delete a price
router.delete("/:id", authenticateUser, authorizeUser, async (req, res) => {
    const deletedPrice = await pricesDAO.deletePrice(req.params.id);
    return res.status(200).json(deletedPrice);
});

module.exports = router;
