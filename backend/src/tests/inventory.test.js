const request = require('supertest');
const app = require('../app');
const prisma = require('../prisma');
const jwt = require('jsonwebtoken');

// Mock Prisma
jest.mock('../prisma', () => ({
    sweet: {
        findUnique: jest.fn(),
        update: jest.fn(),
    },
    user: {
        findUnique: jest.fn(),
    }
}));

const generateToken = (role) => {
    return jwt.sign({ id: 'user-id', role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });
};

describe('Inventory Endpoints', () => {
    describe('POST /api/sweets/:id/purchase', () => {
        it('should purchase sweet successfully', async () => {
            const token = generateToken('USER');
            const sweet = { id: '1', name: 'Barfi', price: 10, quantity: 5 };

            prisma.sweet.findUnique.mockResolvedValue(sweet);
            prisma.sweet.update.mockResolvedValue({ ...sweet, quantity: sweet.quantity - 2 });

            const res = await request(app)
                .post('/api/sweets/1/purchase')
                .set('Authorization', `Bearer ${token}`)
                .send({ quantity: 2 });

            expect(res.statusCode).toEqual(200);
            expect(res.body.message).toBe('Purchase successful');
            expect(res.body.sweet.quantity).toBe(3);
        });

        it('should fail if insufficient quantity', async () => {
            const token = generateToken('USER');
            const sweet = { id: '1', name: 'Barfi', price: 10, quantity: 1 };

            prisma.sweet.findUnique.mockResolvedValue(sweet);

            const res = await request(app)
                .post('/api/sweets/1/purchase')
                .set('Authorization', `Bearer ${token}`)
                .send({ quantity: 2 });

            expect(res.statusCode).toEqual(400);
            expect(res.body.error).toBe('Insufficient quantity');
        });
    });

    describe('POST /api/sweets/:id/restock', () => {
        it('should restock sweet if admin', async () => {
            const token = generateToken('ADMIN');
            const sweet = { id: '1', name: 'Barfi', quantity: 5 };

            prisma.sweet.update.mockResolvedValue({ ...sweet, quantity: 15 });

            const res = await request(app)
                .post('/api/sweets/1/restock')
                .set('Authorization', `Bearer ${token}`)
                .send({ quantity: 10 });

            expect(res.statusCode).toEqual(200);
            expect(res.body.sweet.quantity).toBe(15);
        });

        it('should fail restock if not admin', async () => {
            const token = generateToken('USER');
            const res = await request(app)
                .post('/api/sweets/1/restock')
                .set('Authorization', `Bearer ${token}`)
                .send({ quantity: 10 });

            expect(res.statusCode).toEqual(403);
        });
    });
});
