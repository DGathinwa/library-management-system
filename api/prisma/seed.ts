import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // 1. Seed Librarian & Patron test accounts
  const librarianPassword = await bcrypt.hash('Librarian123!', 10);
  await prisma.user.upsert({
    where: { email: 'librarian@library.com' },
    update: {},
    create: {
      email: 'librarian@library.com',
      name: 'Alex Librarian',
      password: librarianPassword,
      role: 'LIBRARIAN',
    },
  });

  // 2. Seed 4 Study Spaces
  const spaces = [
    { name: 'Quiet Study Room A', capacity: 4, description: 'Silent individual and small-group room' },
    { name: 'Collaborative Pod B', capacity: 6, description: 'Whiteboard and HDMI display equipped' },
    { name: 'Digital Media Lab C', capacity: 2, description: 'Dual-monitor workstation booth' },
    { name: 'Reading Alcove D', capacity: 1, description: 'Private solo reading desk' },
  ];

  for (const space of spaces) {
    await prisma.space.upsert({
      where: { name: space.name },
      update: {},
      create: space,
    });
  }

  console.log('Spaces and Librarian account seeded!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });