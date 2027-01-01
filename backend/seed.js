const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('password123', 10);

  // Create Admin, Librarian, Assistant, Acquisitions, Patron
  await prisma.user.createMany({
    data: [
      { username: 'admin', passwordHash: hash, fullName: 'System Admin', role: 'ADMIN' },
      { username: 'librarian', passwordHash: hash, fullName: 'Jane Librarian', role: 'LIBRARIAN' },
      { username: 'assistant', passwordHash: hash, fullName: 'Tom Assistant', role: 'ASSISTANT' },
      { username: 'acq', passwordHash: hash, fullName: 'Sam Acquisitions', role: 'ACQUISITIONS' },
      { username: 'student1', passwordHash: hash, fullName: 'Bongo Student', role: 'PATRON' },
      { username: 'student2', passwordHash: hash, fullName: 'Shay Student', role: 'PATRON' },
    ],
    skipDuplicates: true,
  });

  // Create Patron Profiles
  const students = await prisma.user.findMany({ where: { role: 'PATRON' } });
  for (const s of students) {
    await prisma.patronProfile.upsert({
      where: { userId: s.id },
      update: {},
      create: {
        userId: s.id,
        membershipType: 'STUDENT',
        phone: '0700000000',
        status: 'ACTIVE',
        expiryDate: new Date('2027-01-01'),
      },
    });
  }

  // Sample Book & Copies
  const book = await prisma.book.upsert({
    where: { isbn: '978-0132350884' },
    update: {},
    create: {
      title: 'Clean Code',
      author: 'Robert C. Martin',
      isbn: '978-0132350884',
      publisher: 'Prentice Hall',
      category: 'Software Engineering',
      year: 2008,
      copies: {
        create: [
          { accessionNumber: 'ACC-001', status: 'AVAILABLE' },
          { accessionNumber: 'ACC-002', status: 'AVAILABLE' },
        ],
      },
    },
  });

  await prisma.announcement.createMany({
    data: [
      { title: 'Welcome to LMS', content: 'Library is now open from 8am to 8pm.' },
    ],
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
