const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../middleware/auth');
const prisma = new PrismaClient();

router.use(authenticate);

router.get('/', authorize('LIBRARIAN', 'ASSISTANT', 'ADMIN'), async (req, res) => {
  const patrons = await prisma.patronProfile.findMany({
    include: { user: true, loans: true, fines: true, reservations: true }
  });
  res.json(patrons);
});

router.put('/:id/status', authorize('LIBRARIAN', 'ADMIN'), async (req, res) => {
  const patron = await prisma.patronProfile.update({
    where: { id: Number(req.params.id) },
    data: { status: req.body.status }
  });
  res.json(patron);
});

module.exports = router;
