require('dotenv').config();
const { PrismaClient: PrismaClientAuth } = require('@prisma/client-auth');

console.log('Type of PrismaClientAuth:', typeof PrismaClientAuth);

try {
    console.log('Attempting instantiation with {}...');
    const prisma = new PrismaClientAuth({});
    console.log('✅ Instantiation with {} successful');
} catch (e) {
    console.error('❌ Instantiation with {} failed:', e.message);
    if (e.stack) console.error(e.stack);
}

try {
    console.log('\nAttempting instantiation with nothing...');
    const prisma2 = new PrismaClientAuth();
    console.log('✅ Instantiation with nothing successful');
} catch (e) {
    console.error('❌ Instantiation with nothing failed:', e.message);
}
