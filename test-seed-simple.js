console.log('Testing Prisma client imports...\n');

try {
    const { PrismaClient: PrismaClientAuth } = require('@prisma/client-auth');
    console.log('✅ Auth client imported');

    const { PrismaClient: PrismaClientAcademic } = require('@prisma/client-academic');
    console.log('✅ Academic client imported');

    const { PrismaClient: PrismaClientSupport } = require('@prisma/client-support');
    console.log('✅ Support client imported');

    const bcrypt = require('bcryptjs');
    console.log('✅ bcryptjs imported');

    // Test instantiation
    const prismaAuth = new PrismaClientAuth();
    console.log('✅ Auth client instantiated');

    const prismaAcademic = new PrismaClientAcademic();
    console.log('✅ Academic client instantiated');

    const prismaSupport = new PrismaClientSupport();
    console.log('✅ Support client instantiated');

    console.log('\n✅ All imports and instantiations successful!');
    console.log('Ready to run seed script.');

} catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\nStack trace:');
    console.error(error.stack);
}
