import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding data...');

  const adminPassword = await bcrypt.hash('admin123', 12);

  // Create primary Admin User (brainforge26@gmail.com)
  const brainforgeAdmin = await prisma.user.upsert({
    where: { email: 'brainforge26@gmail.com' },
    update: {
      role: 'ADMIN',
      password: adminPassword,
    },
    create: {
      name: 'System Admin',
      email: 'brainforge26@gmail.com',
      password: adminPassword,
      role: 'ADMIN',
      adminProfile: {
        create: {},
      },
    },
  });
  console.log('Admin user created:', brainforgeAdmin.email);

  // Create fallback Admin User (admin@shikhonacademy.com)
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@shikhonacademy.com' },
    update: {
      role: 'ADMIN',
      password: adminPassword,
    },
    create: {
      name: 'Super Admin',
      email: 'admin@shikhonacademy.com',
      password: adminPassword,
      role: 'ADMIN',
      adminProfile: {
        create: {},
      },
    },
  });
  console.log('Admin user created:', adminUser.email);

  // Create a Student User
  const studentPassword = await bcrypt.hash('student123', 12);
  const studentUser = await prisma.user.upsert({
    where: { email: 'student@shikhonacademy.com' },
    update: {},
    create: {
      name: 'Test Student',
      email: 'student@shikhonacademy.com',
      password: studentPassword,
      role: 'STUDENT',
      studentProfile: {
        create: {
          guardian: 'Test Guardian',
          address: 'Dhaka, Bangladesh',
        },
      },
    },
  });
  console.log('Student user created:', studentUser.email);

  // Create a Course
  const course = await prisma.course.upsert({
    where: { slug: 'web-development-bootcamp' },
    update: {},
    create: {
      title: 'Web Development Bootcamp',
      slug: 'web-development-bootcamp',
      category: 'Programming',
      description: 'Learn full-stack web development from scratch.',
      duration: '6 Months',
      price: 5000,
      level: 'Beginner',
      seats: 50,
      popular: true,
    },
  });
  console.log('Course created:', course.title);

  console.log('Seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
