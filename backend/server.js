const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'Backend is running!' }));

// Module routes (clean module-based names)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/patrons', require('./routes/patrons'));
app.use('/api/catalogue', require('./routes/catalogue'));
app.use('/api/serials', require('./routes/serials'));
app.use('/api/circulation', require('./routes/circulation'));
app.use('/api/fines', require('./routes/fines'));
app.use('/api/reservations', require('./routes/reservations'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/acquisitions', require('./routes/acquisitions'));
app.use('/api/reports', require('./routes/reports'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
