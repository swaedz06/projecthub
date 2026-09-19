import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

// Parse frontend URLs for CORS (support comma-separated origins)
const rawFrontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
const allowedOrigins = rawFrontendUrl
  .split(',')
  .map(url => url.trim().replace(/\/$/, ''))
  .filter(Boolean);

export const config = {
  nodeEnv,
  isProduction,
  port: parseInt(process.env.PORT || '5000', 10),
  host: process.env.HOST || '0.0.0.0',
  frontendUrl: allowedOrigins[0] || 'http://localhost:5173',
  allowedOrigins,
  jwtSecret: process.env.JWT_SECRET || (isProduction ? '' : 'development-secret-key-change-in-production'),
  jwtExpiresIn: '7d',
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    callbackUrl: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
  },
  adminEmails: (process.env.ADMIN_EMAILS || 'admin@projecthub.edu,faculty.lead@projecthub.edu')
    .split(',')
    .map(email => email.trim().toLowerCase())
    .filter(Boolean),
  storage: {
    type: (process.env.STORAGE_TYPE || 'local').toLowerCase() as 'local' | 's3',
    uploadDir: process.env.UPLOAD_DIR || 'uploads',
    s3: {
      bucket: process.env.S3_BUCKET || '',
      region: process.env.S3_REGION || 'us-east-1',
      endpoint: process.env.S3_ENDPOINT || undefined,
      accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
    },
  },
  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587', 10),
    user: process.env.EMAIL_USER || '',
    password: process.env.EMAIL_PASSWORD || '',
    from: process.env.EMAIL_FROM || 'ProjectHub <no-reply@projecthub.edu>',
  },
};

