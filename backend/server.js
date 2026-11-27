require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { checkDatabase } = require('./config/database');
const { checkHealth } = require('./services/aiService');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: (process.env.FRONTEND_URL || 'http://localhost:3000').split(','), methods: ['GET', 'POST'] }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', async (req, res) => {
  const [ai, database] = await Promise.all([checkHealth(), checkDatabase()]);
  res.json({ success: true, backend: true, ai, database });
});

app.use('/api', require('./routes/enhancementRoutes'));
app.use('/api', require('./routes/historyRoutes'));

app.use(notFound);
app.use(errorHandler);

process.on('unhandledRejection', (e) => console.error('Unhandled rejection:', e));

app.listen(PORT, () => console.log(`ForensicClarity backend running on http://localhost:${PORT}`));
