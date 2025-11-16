require('dotenv').config();
const express = require('express');
const morgan = require('morgan');

const { connectDB } = require('./config/db');


const { globalLimiter, perUserLimiter } = require('./utils/rateLimiter');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
(async () => {
    await connectDB();
})();

app.use(express.json());
app.use(morgan('dev'));
app.use(globalLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/admin', adminRoutes);

// error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening ${PORT}`));