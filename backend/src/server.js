import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes        from './routes/auth.js';
import dashboardRoutes   from './routes/dashboard.js';
import activitiesRoutes  from './routes/activities.js';
import reportingRoutes   from './routes/reportingPeriods.js';
import referenceRoutes   from './routes/reference.js';

dotenv.config();

const app  = express();
const port = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', async (_req, res) => {
  res.json({ success: true, data: 'ok — MongoDB' });
});

app.use('/api/auth',               authRoutes);
app.use('/api/dashboard',          dashboardRoutes);
app.use('/api/activities',         activitiesRoutes);
app.use('/api/reporting-periods',  reportingRoutes);
app.use('/api',                    referenceRoutes);

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ success: false, error: err.message || 'Internal Server Error' });
});

// Connect DB แล้วค่อย start server
connectDB().then(() => {
  app.listen(port, () => {
    console.log(`🚀 Carbon Credit backend (MongoDB) running on http://localhost:${port}`);
  });
});
