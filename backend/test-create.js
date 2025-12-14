require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

console.log('Testing with URL:', process.env.DATABASE_URL);

const prisma = new PrismaClient();

async function main() {
    try {
        await prisma.$connect();
        console.log('Connected.');

        // Attempt a simple create
        const user = await prisma.user.create({
            data: {
                name: 'Test Create',
                email: 'testcreate' + Date.now() + '@example.com',
                password: 'hash',
                role: 'USER'
            }
        });
        console.log('User created:', user.id);
    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
