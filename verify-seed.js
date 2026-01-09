require('dotenv').config();
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient: PrismaClientAuth } = require('@prisma/client-auth');
const { PrismaClient: PrismaClientAcademic } = require('@prisma/client-academic');
const { PrismaClient: PrismaClientSupport } = require('@prisma/client-support');

const poolAuth = new Pool({ connectionString: process.env.DATABASE_AUTH_URL });
const adapterAuth = new PrismaPg(poolAuth);
const prismaAuth = new PrismaClientAuth({ adapter: adapterAuth });

const poolAcademic = new Pool({ connectionString: process.env.DATABASE_ACADEMIC_URL });
const adapterAcademic = new PrismaPg(poolAcademic);
const prismaAcademic = new PrismaClientAcademic({ adapter: adapterAcademic });

const poolSupport = new Pool({ connectionString: process.env.DATABASE_SUPPORT_URL });
const adapterSupport = new PrismaPg(poolSupport);
const prismaSupport = new PrismaClientSupport({ adapter: adapterSupport });

async function verify() {
    console.log('🔍 Verifying Seeded Data...\n');

    try {
        // Check Auth Data
        const users = await prismaAuth.user.count();
        const roles = await prismaAuth.role.count();
        const permissions = await prismaAuth.permission.count();
        console.log(`✅ Auth DB: Found ${users} users, ${roles} roles, ${permissions} permissions.`);

        // Check Academic Data
        const careers = await prismaAcademic.career.count();
        const subjects = await prismaAcademic.subject.count();
        const students = await prismaAcademic.student.count();
        console.log(`✅ Academic DB: Found ${careers} careers, ${subjects} subjects, ${students} students.`);

        // Check Support Data
        const auditLogs = await prismaSupport.auditLog.count();
        const systemLogs = await prismaSupport.systemLog.count();
        console.log(`✅ Support DB: Found ${auditLogs} audit logs, ${systemLogs} system logs.`);

        console.log('\n✨ Verification successful! Data persists.');
    } catch (error) {
        console.error('❌ Verification failed:', error);
        process.exit(1);
    } finally {
        await prismaAuth.$disconnect();
        await prismaAcademic.$disconnect();
        await prismaSupport.$disconnect();
    }
}

verify();
