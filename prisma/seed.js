// Load environment variables
require('dotenv').config();

const { PrismaClient: PrismaClientAuth } = require('@prisma/client-auth');
const { PrismaClient: PrismaClientAcademic } = require('@prisma/client-academic');
const { PrismaClient: PrismaClientSupport } = require('@prisma/client-support');
const bcrypt = require('bcryptjs');

const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const poolAuth = new Pool({ connectionString: process.env.DATABASE_AUTH_URL });
const adapterAuth = new PrismaPg(poolAuth);
const prismaAuth = new PrismaClientAuth({ adapter: adapterAuth });

const poolAcademic = new Pool({ connectionString: process.env.DATABASE_ACADEMIC_URL });
const adapterAcademic = new PrismaPg(poolAcademic);
const prismaAcademic = new PrismaClientAcademic({ adapter: adapterAcademic });

const poolSupport = new Pool({ connectionString: process.env.DATABASE_SUPPORT_URL });
const adapterSupport = new PrismaPg(poolSupport);
const prismaSupport = new PrismaClientSupport({ adapter: adapterSupport });

async function main() {
    console.log('🌱 Starting database seeding...\n');

    // ========================================
    // CLEANUP
    // ========================================
    console.log('🧹 Cleaning up databases...');

    // Auth cleanup
    await prismaAuth.userRole.deleteMany();
    await prismaAuth.rolePermission.deleteMany();
    await prismaAuth.permission.deleteMany();
    await prismaAuth.role.deleteMany();
    await prismaAuth.user.deleteMany();

    // Academic cleanup
    await prismaAcademic.studentSubject.deleteMany();
    await prismaAcademic.teacherSubject.deleteMany();
    await prismaAcademic.subject.deleteMany();
    await prismaAcademic.cycle.deleteMany();
    await prismaAcademic.student.deleteMany();
    await prismaAcademic.teacher.deleteMany();
    await prismaAcademic.career.deleteMany();
    await prismaAcademic.specialty.deleteMany();

    // Support cleanup
    await prismaSupport.auditLog.deleteMany();
    await prismaSupport.systemLog.deleteMany();

    console.log('✅ Databases cleaned\n');

    // ========================================
    // AUTH DATABASE SEEDING
    // ========================================
    console.log('📝 Seeding Auth Database...');

    // Create Permissions
    const permissions = await Promise.all([
        prismaAuth.permission.create({
            data: {
                name: 'create:users',
                description: 'Create new users',
            },
        }),
        prismaAuth.permission.create({
            data: {
                name: 'read:users',
                description: 'Read user information',
            },
        }),
        prismaAuth.permission.create({
            data: {
                name: 'update:users',
                description: 'Update user information',
            },
        }),
        prismaAuth.permission.create({
            data: {
                name: 'delete:users',
                description: 'Delete users',
            },
        }),
        prismaAuth.permission.create({
            data: {
                name: 'manage:academic',
                description: 'Manage academic resources',
            },
        }),
        prismaAuth.permission.create({
            data: {
                name: 'view:academic',
                description: 'View academic resources',
            },
        }),
    ]);
    console.log(`✅ Created ${permissions.length} permissions`);

    // Create Roles
    const adminRole = await prismaAuth.role.create({
        data: {
            name: 'admin',
            description: 'Administrator with full access',
        },
    });

    const teacherRole = await prismaAuth.role.create({
        data: {
            name: 'teacher',
            description: 'Teacher with academic management access',
        },
    });

    const studentRole = await prismaAuth.role.create({
        data: {
            name: 'student',
            description: 'Student with limited access',
        },
    });
    console.log('✅ Created 3 roles');

    // Assign Permissions to Roles
    await prismaAuth.rolePermission.createMany({
        data: [
            // Admin gets all permissions
            { roleId: adminRole.id, permissionId: permissions[0].id },
            { roleId: adminRole.id, permissionId: permissions[1].id },
            { roleId: adminRole.id, permissionId: permissions[2].id },
            { roleId: adminRole.id, permissionId: permissions[3].id },
            { roleId: adminRole.id, permissionId: permissions[4].id },
            { roleId: adminRole.id, permissionId: permissions[5].id },
            // Teacher gets academic management and view
            { roleId: teacherRole.id, permissionId: permissions[4].id },
            { roleId: teacherRole.id, permissionId: permissions[5].id },
            // Student gets only view access
            { roleId: studentRole.id, permissionId: permissions[5].id },
        ],
    });
    console.log('✅ Assigned permissions to roles');

    // Create Users with hashed passwords
    const hashedPassword = await bcrypt.hash('password123', 10);

    const adminUser = await prismaAuth.user.create({
        data: {
            name: 'Admin User',
            email: 'admin@university.edu',
            username: 'admin',
            password: hashedPassword,
            isActive: true,
        },
    });

    const teacher1User = await prismaAuth.user.create({
        data: {
            name: 'John Smith',
            email: 'john.smith@university.edu',
            username: 'jsmith',
            password: hashedPassword,
            isActive: true,
        },
    });

    const teacher2User = await prismaAuth.user.create({
        data: {
            name: 'Maria Garcia',
            email: 'maria.garcia@university.edu',
            username: 'mgarcia',
            password: hashedPassword,
            isActive: true,
        },
    });

    const student1User = await prismaAuth.user.create({
        data: {
            name: 'Carlos Rodriguez',
            email: 'carlos.rodriguez@student.university.edu',
            username: 'crodriguez',
            password: hashedPassword,
            isActive: true,
        },
    });

    const student2User = await prismaAuth.user.create({
        data: {
            name: 'Ana Martinez',
            email: 'ana.martinez@student.university.edu',
            username: 'amartinez',
            password: hashedPassword,
            isActive: true,
        },
    });
    console.log('✅ Created 5 users');

    // Assign Roles to Users
    await prismaAuth.userRole.createMany({
        data: [
            { userId: adminUser.id, roleId: adminRole.id },
            { userId: teacher1User.id, roleId: teacherRole.id },
            { userId: teacher2User.id, roleId: teacherRole.id },
            { userId: student1User.id, roleId: studentRole.id },
            { userId: student2User.id, roleId: studentRole.id },
        ],
    });
    console.log('✅ Assigned roles to users\n');

    // ========================================
    // ACADEMIC DATABASE SEEDING
    // ========================================
    console.log('📚 Seeding Academic Database...');

    // Create Specialties
    const engineeringSpecialty = await prismaAcademic.specialty.create({
        data: {
            name: 'Engineering',
            description: 'Engineering and Technology programs',
        },
    });

    const businessSpecialty = await prismaAcademic.specialty.create({
        data: {
            name: 'Business',
            description: 'Business and Management programs',
        },
    });

    const healthSpecialty = await prismaAcademic.specialty.create({
        data: {
            name: 'Health Sciences',
            description: 'Health and Medical programs',
        },
    });
    console.log('✅ Created 3 specialties');

    // Create Careers
    const softwareCareer = await prismaAcademic.career.create({
        data: {
            name: 'Software Engineering',
            totalCycles: 10,
            durationYears: 5,
            specialtyId: engineeringSpecialty.id,
        },
    });

    const businessCareer = await prismaAcademic.career.create({
        data: {
            name: 'Business Administration',
            totalCycles: 10,
            durationYears: 5,
            specialtyId: businessSpecialty.id,
        },
    });

    const nursingCareer = await prismaAcademic.career.create({
        data: {
            name: 'Nursing',
            totalCycles: 10,
            durationYears: 5,
            specialtyId: healthSpecialty.id,
        },
    });
    console.log('✅ Created 3 careers');

    // Create Cycles
    const cycles = await Promise.all([
        prismaAcademic.cycle.create({ data: { name: 'Cycle I', number: 1 } }),
        prismaAcademic.cycle.create({ data: { name: 'Cycle II', number: 2 } }),
        prismaAcademic.cycle.create({ data: { name: 'Cycle III', number: 3 } }),
        prismaAcademic.cycle.create({ data: { name: 'Cycle IV', number: 4 } }),
        prismaAcademic.cycle.create({ data: { name: 'Cycle V', number: 5 } }),
    ]);
    console.log(`✅ Created ${cycles.length} cycles`);

    // Create Subjects
    const subjects = await Promise.all([
        // Software Engineering subjects
        prismaAcademic.subject.create({
            data: {
                name: 'Introduction to Programming',
                credits: 4,
                careerId: softwareCareer.id,
                cycleId: cycles[0].id,
            },
        }),
        prismaAcademic.subject.create({
            data: {
                name: 'Data Structures',
                credits: 4,
                careerId: softwareCareer.id,
                cycleId: cycles[1].id,
            },
        }),
        prismaAcademic.subject.create({
            data: {
                name: 'Database Design',
                credits: 3,
                careerId: softwareCareer.id,
                cycleId: cycles[2].id,
            },
        }),
        // Business Administration subjects
        prismaAcademic.subject.create({
            data: {
                name: 'Introduction to Business',
                credits: 3,
                careerId: businessCareer.id,
                cycleId: cycles[0].id,
            },
        }),
        prismaAcademic.subject.create({
            data: {
                name: 'Marketing Fundamentals',
                credits: 3,
                careerId: businessCareer.id,
                cycleId: cycles[1].id,
            },
        }),
        // Nursing subjects
        prismaAcademic.subject.create({
            data: {
                name: 'Anatomy and Physiology',
                credits: 5,
                careerId: nursingCareer.id,
                cycleId: cycles[0].id,
            },
        }),
    ]);
    console.log(`✅ Created ${subjects.length} subjects`);

    // Create Teachers
    const teacher1 = await prismaAcademic.teacher.create({
        data: {
            userId: teacher1User.id,
            firstName: 'John',
            lastName: 'Smith',
            email: 'john.smith@university.edu',
            phone: '+1-555-0101',
        },
    });

    const teacher2 = await prismaAcademic.teacher.create({
        data: {
            userId: teacher2User.id,
            firstName: 'Maria',
            lastName: 'Garcia',
            email: 'maria.garcia@university.edu',
            phone: '+1-555-0102',
        },
    });
    console.log('✅ Created 2 teachers');

    // Assign Teachers to Subjects
    await prismaAcademic.teacherSubject.createMany({
        data: [
            { teacherId: teacher1.id, subjectId: subjects[0].id },
            { teacherId: teacher1.id, subjectId: subjects[1].id },
            { teacherId: teacher1.id, subjectId: subjects[2].id },
            { teacherId: teacher2.id, subjectId: subjects[3].id },
            { teacherId: teacher2.id, subjectId: subjects[4].id },
        ],
    });
    console.log('✅ Assigned teachers to subjects');

    // Create Students
    const student1 = await prismaAcademic.student.create({
        data: {
            userId: student1User.id,
            firstName: 'Carlos',
            lastName: 'Rodriguez',
            email: 'carlos.rodriguez@student.university.edu',
            phone: '+1-555-0201',
            careerId: softwareCareer.id,
        },
    });

    const student2 = await prismaAcademic.student.create({
        data: {
            userId: student2User.id,
            firstName: 'Ana',
            lastName: 'Martinez',
            email: 'ana.martinez@student.university.edu',
            phone: '+1-555-0202',
            careerId: businessCareer.id,
        },
    });
    console.log('✅ Created 2 students');

    // Enroll Students in Subjects
    await prismaAcademic.studentSubject.createMany({
        data: [
            {
                studentId: student1.id,
                subjectId: subjects[0].id,
                grade: 18.5,
                passed: true,
            },
            {
                studentId: student1.id,
                subjectId: subjects[1].id,
                grade: 16.0,
                passed: true,
            },
            {
                studentId: student1.id,
                subjectId: subjects[2].id,
                grade: null,
                passed: false,
            },
            {
                studentId: student2.id,
                subjectId: subjects[3].id,
                grade: 17.5,
                passed: true,
            },
            {
                studentId: student2.id,
                subjectId: subjects[4].id,
                grade: null,
                passed: false,
            },
        ],
    });
    console.log('✅ Enrolled students in subjects\n');

    // ========================================
    // SUPPORT DATABASE SEEDING
    // ========================================
    console.log('🔧 Seeding Support Database...');

    // Create Audit Logs
    await prismaSupport.auditLog.createMany({
        data: [
            {
                userId: adminUser.id,
                action: 'CREATE',
                resource: 'User',
                details: { username: 'admin', role: 'admin' },
                ipAddress: '192.168.1.1',
            },
            {
                userId: adminUser.id,
                action: 'CREATE',
                resource: 'Role',
                details: { roleName: 'admin' },
                ipAddress: '192.168.1.1',
            },
            {
                userId: teacher1User.id,
                action: 'LOGIN',
                resource: 'Auth',
                details: { username: 'jsmith' },
                ipAddress: '192.168.1.10',
            },
            {
                userId: student1User.id,
                action: 'VIEW',
                resource: 'Subject',
                details: { subjectId: subjects[0].id },
                ipAddress: '192.168.1.20',
            },
        ],
    });
    console.log('✅ Created 4 audit logs');

    // Create System Logs
    await prismaSupport.systemLog.createMany({
        data: [
            {
                level: 'INFO',
                message: 'Application started successfully',
                context: 'Bootstrap',
            },
            {
                level: 'INFO',
                message: 'Database connection established',
                context: 'Database',
            },
            {
                level: 'WARN',
                message: 'High memory usage detected',
                context: 'Performance',
            },
            {
                level: 'ERROR',
                message: 'Failed to send email notification',
                context: 'EmailService',
                stack: 'Error: SMTP connection timeout\n  at EmailService.send',
            },
        ],
    });
    console.log('✅ Created 4 system logs\n');

    console.log('✨ Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log('  Auth DB: 5 users, 3 roles, 6 permissions');
    console.log('  Academic DB: 3 specialties, 3 careers, 5 cycles, 6 subjects, 2 teachers, 2 students');
    console.log('  Support DB: 4 audit logs, 4 system logs');
    console.log('\n🔑 Default password for all users: password123');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prismaAuth.$disconnect();
        await prismaAcademic.$disconnect();
        await prismaSupport.$disconnect();
    });
