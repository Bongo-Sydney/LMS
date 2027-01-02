const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../middleware/auth');
const prisma = new PrismaClient();

router.use(authenticate, authorize('ACQUISITIONS', 'LIBRARIAN', 'ADMIN'));

router.get('/', async (req, res) => {
  const orders = await prisma.purchaseOrder.findMany({ orderBy: { id: 'desc' } });
  res.json(orders);
});

router.post('/', async (req, res) => {
  const { title, author, quantity, estimatedCost, supplier } = req.body;
  const qty = Number(quantity);
  const cost = Number(estimatedCost);
  if (!title || !author || !Number.isInteger(qty) || qty < 1 || !(cost >= 0)) {
    return res.status(400).json({ error: 'Invalid order details' });
  }
  const order = await prisma.purchaseOrder.create({
    data: { title, author, quantity: qty, estimatedCost: cost, supplier }
  });
  res.status(201).json(order);
});

router.put('/:id/status', async (req, res) => {
  const { status } = req.body;
  if (!['REQUESTED', 'APPROVED', 'ORDERED', 'RECEIVED', 'CANCELLED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  try {
    const order = await prisma.purchaseOrder.update({
      where: { id: Number(req.params.id) },
      data: { status }
    });
    res.json(order);
  } catch {
    res.status(404).json({ error: 'Order not found' });
  }
});

module.exports = router;
