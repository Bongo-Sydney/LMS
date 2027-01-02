const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../middleware/auth');
const prisma = new PrismaClient();

router.use(authenticate);

router.get('/dashboard', authorize('LIBRARIAN', 'ADMIN', 'ACQUISITIONS'), async (req, res) => {
  const [books, copies, loans, activeLoans, fines, orders] = await Promise.all([
    prisma.book.count(),
    prisma.bookCopy.count(),
    prisma.loan.count(),
    prisma.loan.count({ where: { isReturned: false } }),
    prisma.fine.aggregate({ _sum: { amount: true }, where: { isPaid: false } }),
    prisma.purchaseOrder.aggregate({ _sum: { estimatedCost: true } })
  ]);
  const byCategory = await prisma.book.groupBy({
    by: ['category'],
    _count: { id: true }
  });
  res.json({
    totalTitles: books,
    totalCopies: copies,
    totalLoans: loans,
    activeLoans,
    unpaidFinesTotal: fines._sum.amount || 0,
    acquisitionsSpend: orders._sum.estimatedCost || 0,
    byCategory
  });
});

router.get('/export/loans.csv', authorize('LIBRARIAN', 'ADMIN'), async (req, res) => {
  const loans = await prisma.loan.findMany({
    include: { copy: { include: { book: true } }, patron: { include: { user: true } } }
  });
  const quote = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const day = (d) => d.toISOString().slice(0, 10);
  let csv = 'LoanID,Book,Patron,IssueDate,DueDate,Returned\n';
  loans.forEach(l => {
    csv += `${l.id},${quote(l.copy.book.title)},${quote(l.patron.user.fullName)},${day(l.issueDate)},${day(l.dueDate)},${l.isReturned}\n`;
  });
  res.setHeader('Content-Type', 'text/csv');
  res.send(csv);
});

module.exports = router;
