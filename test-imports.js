try {
    const { PrismaClient: PrismaClientAuth } = require('../prisma/generated/client-auth');
    console.log('✅ Auth client loaded successfully');

    const { PrismaClient: PrismaClientAcademic } = require('../prisma/generated/client-academic');
    console.log('✅ Academic client loaded successfully');

    const { PrismaClient: PrismaClientSupport } = require('../prisma/generated/client-support');
    console.log('✅ Support client loaded successfully');

    const bcrypt = require('bcryptjs');
    console.log('✅ bcryptjs loaded successfully');

    console.log('\n✅ All modules loaded successfully!');
} catch (error) {
    console.error('❌ Error loading modules:', error.message);
    console.error('Stack:', error.stack);
}
