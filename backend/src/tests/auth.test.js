const request = require('supertest');
const app = require('../app');
const prisma = require('../prisma');

// Mock Prisma
jest.mock('../prisma', () => ({
    user: {
        findUnique: jest.fn(),
        create: jest.fn(),
    },
}));

describe('Auth Endpoints', () => {
    describe('POST /api/auth/register', () => {
        it('should register a new user successfully', async () => {
            const newUser = {
                name: 'John Doe',
                email: 'john@example.com',
                password: 'password123',
            };

            // Mock Prisma behavior
            prisma.user.findUnique.mockResolvedValue(null); // No existing user
            prisma.user.create.mockResolvedValue({
                id: 'user-id-123',
                name: newUser.name,
                email: newUser.email,
                role: 'USER',
            });

            const res = await request(app).post('/api/auth/register').send(newUser);

            expect(res.statusCode).toEqual(201);
            expect(res.body).toHaveProperty('token');
            expect(res.body.user).toHaveProperty('id');
            expect(res.body.user.email).toBe(newUser.email);
        });

        it('should return 400 if email already exists', async () => {
            const existingUser = {
                name: 'Jane Doe',
                email: 'jane@example.com',
                password: 'password123',
            };

            prisma.user.findUnique.mockResolvedValue({ id: 'existing-id' });

            const res = await request(app).post('/api/auth/register').send(existingUser);

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('error', 'Email already exists');
        });
    });

    describe('POST /api/auth/login', () => {
        it('should login successfully with valid credentials', async () => {
            const user = {
                email: 'john@example.com',
                password: 'password123',
            };

            const hashedPassword = await require('bcryptjs').hash(user.password, 10);

            // Mock Prisma behavior
            prisma.user.findUnique.mockResolvedValue({
                id: 'user-id-123',
                email: user.email,
                password: hashedPassword,
                role: 'USER',
            });

            const res = await request(app).post('/api/auth/login').send(user);

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('token');
        });

        it('should return 401 for invalid credentials', async () => {
            const user = {
                email: 'john@example.com',
                password: 'wrongpassword',
            };

            const hashedPassword = await require('bcryptjs').hash('password123', 10);

            prisma.user.findUnique.mockResolvedValue({
                id: 'user-id-123',
                email: user.email,
                password: hashedPassword,
            });

            const res = await request(app).post('/api/auth/login').send(user);

            expect(res.statusCode).toEqual(401);
            expect(res.body).toHaveProperty('error', 'Invalid email or password');
        });
    });
});
