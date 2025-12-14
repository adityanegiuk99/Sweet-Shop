const prisma = require('../prisma');
const Joi = require('joi');

const sweetSchema = Joi.object({
    name: Joi.string().required(),
    category: Joi.string().required(),
    price: Joi.number().min(0).required(),
    quantity: Joi.number().integer().min(0).required(),
});

exports.getAllSweets = async (req, res, next) => {
    try {
        const sweets = await prisma.sweet.findMany();
        res.json(sweets);
    } catch (error) {
        next(error);
    }
};

exports.createSweet = async (req, res, next) => {
    try {
        const { error } = sweetSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const { name, category, price, quantity } = req.body;

        const sweet = await prisma.sweet.create({
            data: {
                name,
                category,
                price,
                quantity,
            },
        });

        res.status(201).json(sweet);
    } catch (error) {
        next(error);
    }
};

exports.updateSweet = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { error } = sweetSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const { name, category, price, quantity } = req.body;

        try {
            const updatedSweet = await prisma.sweet.update({
                where: { id },
                data: { name, category, price, quantity },
            });
            res.json(updatedSweet);
        } catch (e) {
            if (e.code === 'P2025') {
                return res.status(404).json({ error: 'Sweet not found' });
            }
            throw e;
        }
    } catch (error) {
        next(error);
    }
};

exports.deleteSweet = async (req, res, next) => {
    try {
        const { id } = req.params;
        try {
            await prisma.sweet.delete({
                where: { id },
            });
            res.json({ message: 'Sweet deleted successfully' });
        } catch (e) {
            if (e.code === 'P2025') {
                return res.status(404).json({ error: 'Sweet not found' });
            }
            throw e;
        }
    } catch (error) {
        next(error);
    }
};

exports.searchSweets = async (req, res, next) => {
    try {
        const { q, category, minPrice, maxPrice } = req.query;

        const where = {};

        if (q) {
            where.name = { contains: q, mode: 'insensitive' };
        }

        if (category) {
            where.category = { contains: category, mode: 'insensitive' };
        }

        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice) where.price.gte = parseFloat(minPrice);
            if (maxPrice) where.price.lte = parseFloat(maxPrice);
        }

        const sweets = await prisma.sweet.findMany({ where });
        res.json(sweets);
    } catch (error) {
        next(error);
    }
};

exports.purchaseSweet = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;

        if (!quantity || quantity <= 0) return res.status(400).json({ error: 'Invalid quantity' });

        // Use transaction or atomic update logic
        // Verify stock first
        const sweet = await prisma.sweet.findUnique({ where: { id } });
        if (!sweet) return res.status(404).json({ error: 'Sweet not found' });

        if (sweet.quantity < quantity) {
            return res.status(400).json({ error: 'Insufficient quantity' });
        }

        const updatedSweet = await prisma.sweet.update({
            where: { id },
            data: { quantity: { decrement: quantity } },
        });

        res.json({ message: 'Purchase successful', sweet: updatedSweet });
    } catch (error) {
        next(error);
    }
};

exports.restockSweet = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;

        if (!quantity || quantity <= 0) return res.status(400).json({ error: 'Invalid quantity' });

        try {
            const updatedSweet = await prisma.sweet.update({
                where: { id },
                data: { quantity: { increment: quantity } },
            });
            res.json({ message: 'Restock successful', sweet: updatedSweet });
        } catch (e) {
            if (e.code === 'P2025') {
                return res.status(404).json({ error: 'Sweet not found' });
            }
            throw e;
        }
    } catch (error) {
        next(error);
    }
};
