const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const SECRET = process.env.JWT_SECRET || 'lms_super_secret_jwt_key_2025';

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await prisma.user.findUnique({ where: { username }, include: { patron: true } });
  if (!user || !user.isActive) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, role: user.role, fullName: user.fullName }, SECRET, { expiresIn: '8h' });
  res.json({ token, user: { id: user.id, username: user.username, fullName: user.fullName, role: user.role, patron: user.patron } });
});

router.post('/register', async (req, res) => {
  const { username, password, fullName, role, membershipType } = req.body;
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        username,
        passwordHash,
        fullName,
        role: role || 'PATRON',
        patron: role === 'PATRON' || !role ? {
          create: { membershipType: membershipType || 'STUDENT', phone: '', status: 'ACTIVE', expiryDate: new Date('2027-01-01') }
        } : undefined
      },
      include: { patron: true }
    });
    res.status(201).json({ id: user.id, username: user.username, role: user.role });
  } catch (e) {
    res.status(400).json({ error: 'Username already exists' });
  }
});

module.exports = router;
