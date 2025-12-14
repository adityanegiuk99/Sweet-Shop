const request = require('supertest');
const app = require('../app');
const prisma = require('../prisma');
const jwt = require('jsonwebtoken');

// Mock Prisma
jest.mock('../prisma', () => ({
    sweet: {
        findMany: jest.fn(),
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
    user: {
        // Keep mock for auth if needed, or just let it be empty if not used here
    }
}));

const generateToken = (role) => {
    return jwt.sign({ id: 'user-id', role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });
};

describe('Sweets Endpoints', () => {
    describe('GET /api/sweets', () => {
        it('should return a list of sweets', async () => {
            const mockSweets = [
                { id: '1', name: 'Lado', category: 'Indian', price: 10, quantity: 100 },
                { id: '2', name: 'Chocolate', category: 'Western', price: 20, quantity: 50 },
            ];

            prisma.sweet.findMany.mockResolvedValue(mockSweets);

            const res = await request(app).get('/api/sweets');

            expect(res.statusCode).toEqual(200);
            expect(Array.isArray(res.body)).toBeTruthy();
            expect(res.body.length).toBe(2);
        });
    });

    describe('POST /api/sweets', () => {
        const newSweet = {
            name: 'Kaju Katli',
            category: 'Indian',
            price: 15,
            quantity: 20,
        };

        it('should fail if no token provided', async () => {
            const res = await request(app).post('/api/sweets').send(newSweet);
            expect(res.statusCode).toEqual(401);
        });

        it('should fail if user is not admin', async () => {
            const token = generateToken('USER');
            const res = await request(app)
                .post('/api/sweets')
                .set('Authorization', `Bearer ${token}`)
                .send(newSweet);

            expect(res.statusCode).toEqual(403);
        });

        it('should create sweet if user is admin', async () => {
            const token = generateToken('ADMIN');

            prisma.sweet.create.mockResolvedValue({
                id: 'new-sweet-id',
                ...newSweet,
                createdAt: new Date(),
                updatedAt: new Date(),
            });

            const res = await request(app)
                .post('/api/sweets')
                .set('Authorization', `Bearer ${token}`)
                .send(newSweet);

            expect(res.statusCode).toEqual(201);
            expect(res.body.name).toBe(newSweet.name);
        });
    });

    describe('PUT /api/sweets/:id', () => {
        it('should update sweet if user is admin', async () => {
            const token = generateToken('ADMIN');
            const updatedData = { name: 'Updated Sweet', category: 'Indian', price: 20, quantity: 30 };

            prisma.sweet.update.mockResolvedValue({ id: '1', ...updatedData });

            const res = await request(app)
                .put('/api/sweets/1')
                .set('Authorization', `Bearer ${token}`)
                .send(updatedData);

            expect(res.statusCode).toEqual(200);
            expect(res.body.name).toBe('Updated Sweet');
        });

        it('should fail if user is not admin', async () => {
            const token = generateToken('USER');
            const res = await request(app)
                .put('/api/sweets/1')
                .set('Authorization', `Bearer ${token}`)
                .send({ name: 'Fail' });

            expect(res.statusCode).toEqual(403);
        });
    });

    describe('DELETE /api/sweets/:id', () => {
        it('should delete sweet if user is admin', async () => {
            const token = generateToken('ADMIN');
            prisma.sweet.delete.mockResolvedValue({ id: '1' });

            const res = await request(app)
                .delete('/api/sweets/1')
                .set('Authorization', `Bearer ${token}`);

            expect(res.statusCode).toEqual(200);
            expect(res.body.message).toBe('Sweet deleted successfully');
        });
    });

    describe('GET /api/sweets/search', () => {
        it('should search sweets by name', async () => {
            const mockSweets = [{ id: '1', name: 'Lado', category: 'Indian', price: 10, quantity: 100 }];
            prisma.sweet.findMany.mockResolvedValue(mockSweets);

            const res = await request(app).get('/api/sweets/search?q=Lado');

            expect(res.statusCode).toEqual(200);
            expect(res.body.length).toBe(1);
        });
    });
});
