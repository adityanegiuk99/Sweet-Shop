const express = require('express');
const router = express.Router();
const sweetsController = require('../controllers/sweetsController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

// Public
router.get('/search', sweetsController.searchSweets);
router.get('/', sweetsController.getAllSweets);

// Protected (Admin only)
router.post('/', authMiddleware, roleMiddleware('ADMIN'), sweetsController.createSweet);
router.put('/:id', authMiddleware, roleMiddleware('ADMIN'), sweetsController.updateSweet);
router.delete('/:id', authMiddleware, roleMiddleware('ADMIN'), sweetsController.deleteSweet);
router.post('/:id/restock', authMiddleware, roleMiddleware('ADMIN'), sweetsController.restockSweet);

// Protected (User/Admin)
router.post('/:id/purchase', authMiddleware, sweetsController.purchaseSweet);

module.exports = router;
