import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config/env.js';

import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import milestoneRoutes from './routes/milestoneRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import invitationRoutes from './routes/invitationRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import showcaseRoutes from './routes/showcaseRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

if (config.isProduction && !config.jwtSecret) {
  console.error('[ProjectHub Fatal]: JWT_SECRET must be set in production.');
  process.exit(1);
}

// Restricted CORS configuration
const allowedOriginsSet = new Set(config.allowedOrigins);
if (!config.isProduction) {
  allowedOriginsSet.add('http://localhost:5173');
  allowedOriginsSet.add('http://127.0.0.1:5173');
  allowedOriginsSet.add('http://localhost:3000');
}

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (e.g. curl, server-to-server, health checks)
    if (!origin) return callback(null, true);

    if (allowedOriginsSet.has(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS error: origin ${origin} is not permitted.`));
  },
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads folder
const uploadsPath = path.resolve(process.cwd(), config.storage.uploadDir || 'uploads');
app.use('/uploads', express.static(uploadsPath));

// Production Health check (Requirement 5)
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// Additional API health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'online',
    service: 'ProjectHub API',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/milestones', milestoneRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/invitations', invitationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/showcase', showcaseRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);

// 404 Route handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'Resource not found on ProjectHub API' });
});

// Friendly Global Error Handler (Never expose stack traces to client)
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[ProjectHub Server Error]:', err.message || err);

  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ message: 'File size exceeds maximum 50 MB limit.' });
      return;
    }
    res.status(400).json({ message: `Upload error: ${err.message}` });
    return;
  }

  res.status(err.status || 500).json({
    message: err.message || 'Something went wrong. Please try again.',
  });
});

app.listen(config.port, config.host, () => {
  console.log(`🚀 ProjectHub Server running on http://${config.host}:${config.port}`);
  console.log(`🔒 Admin allowlist configured with: ${config.adminEmails.join(', ')}`);
});

