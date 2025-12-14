const { PrismaClient } = require('@prisma/client');

// Force 127.0.0.1 and directConnection
const url = "mongodb://127.0.0.1:27017/sweet_shop_db?directConnection=true";
console.log('Testing with URL:', url);

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: url
        }
    }
});

async function main() {
    try {
        await prisma.$connect();
        console.log('Connected.');

        // Attempt a simple create
        const user = await prisma.user.create({
            data: {
                name: 'Test Create 127',
                email: 'test127_' + Date.now() + '@example.com',
                password: 'hash',
                role: 'USER'
            }
        });
        console.log('User created:', user.id);
    } catch (e) {
        console.error('Error Name:', e.name);
        console.error('Error Code:', e.code);
        console.error('Error Message:', e.message);
    } finally {
        await prisma.$disconnect();
    }
}

main();
