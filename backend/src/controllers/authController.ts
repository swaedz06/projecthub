import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import prisma from '../prisma.js';
import { config } from '../config/env.js';
import { logActivity } from '../services/activityService.js';

const googleClient = new OAuth2Client(config.google.clientId);
const googleOAuthClient = new OAuth2Client(
  config.google.clientId,
  config.google.clientSecret,
  config.google.callbackUrl
);


function generateToken(user: { id: string; email: string; role: string; fullName: string }) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    },
    config.jwtSecret,
    { expiresIn: '7d' }
  );
}

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { fullName, email, password, confirmPassword, studentId, department, year } = req.body;

    if (!fullName || !email || !password) {
      res.status(400).json({ message: 'Full name, email, and password are required.' });
      return;
    }

    if (password !== confirmPassword) {
      res.status(400).json({ message: 'Passwords do not match.' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ message: 'Password must be at least 6 characters.' });
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check existing
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      res.status(409).json({ message: 'An account with this email address already exists.' });
      return;
    }

    if (studentId) {
      const existingId = await prisma.user.findUnique({
        where: { studentId },
      });
      if (existingId) {
        res.status(409).json({ message: 'A student with this Student ID already exists.' });
        return;
      }
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Explicitly enforce role=STUDENT
    const user = await prisma.user.create({
      data: {
        fullName,
        email: normalizedEmail,
        passwordHash,
        studentId: studentId || null,
        department: department || 'General',
        year: year || '1st Year',
        role: 'STUDENT',
        settings: {
          create: {
            emailNotifications: true,
            taskAssignedNotify: true,
            invitationNotify: true,
            deadlineReminderNotify: true,
            projectUpdateNotify: true,
          },
        },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        studentId: true,
        department: true,
        year: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    const token = generateToken(user);

    await logActivity({
      userId: user.id,
      action: 'USER_REGISTERED',
      details: `${user.fullName} created a student account`,
    });

    res.status(201).json({
      message: 'Registration successful',
      token,
      user,
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed. Please try again later.' });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required.' });
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { settings: true },
    });

    if (!user || !user.passwordHash) {
      res.status(401).json({ message: 'Incorrect email or password.' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ message: 'Incorrect email or password.' });
      return;
    }

    const token = generateToken(user);

    const { passwordHash: _, ...safeUser } = user;

    res.json({
      message: 'Login successful',
      token,
      user: safeUser,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
}

export async function googleAuth(req: Request, res: Response): Promise<void> {
  try {
    const { credential } = req.body;

    if (!credential) {
      res.status(400).json({ message: 'Google credential token is required.' });
      return;
    }

    let payload: any = null;

    if (config.google.clientId) {
      try {
        const ticket = await googleClient.verifyIdToken({
          idToken: credential,
          audience: config.google.clientId,
        });
        payload = ticket.getPayload();
      } catch (err: any) {
        console.error('Google ID token verification failed:', err.message);
        // If client ID is set and verify fails, reject
        res.status(401).json({ message: 'Unable to sign in with Google. Invalid token.' });
        return;
      }
    } else {
      if (config.isProduction) {
        res.status(503).json({ message: 'Google OAuth is not configured on this server.' });
        return;
      }
      // In development when GOOGLE_CLIENT_ID is not configured in .env, decode the JWT payload for local testing
      const decoded: any = jwt.decode(credential);
      if (decoded && decoded.email) {
        payload = decoded;
      } else {
        res.status(400).json({ message: 'Unable to decode Google token.' });
        return;
      }
    }

    if (!payload || !payload.email) {
      res.status(400).json({ message: 'Google authentication payload invalid.' });
      return;
    }

    const email = payload.email.toLowerCase().trim();
    const fullName = payload.name || payload.given_name || email.split('@')[0];
    const avatarUrl = payload.picture || null;
    const googleId = payload.sub;

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ googleId }, { email }],
      },
      include: { settings: true },
    });

    if (user) {
      // Update googleId or avatar if not set
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: user.googleId || googleId,
          avatarUrl: user.avatarUrl || avatarUrl,
        },
        include: { settings: true },
      });
    } else {
      // Create new student
      user = await prisma.user.create({
        data: {
          email,
          fullName,
          googleId,
          avatarUrl,
          role: 'STUDENT',
          department: 'General',
          year: '1st Year',
          settings: {
            create: {
              emailNotifications: true,
              taskAssignedNotify: true,
              invitationNotify: true,
              deadlineReminderNotify: true,
              projectUpdateNotify: true,
            },
          },
        },
        include: { settings: true },
      });

      await logActivity({
        userId: user.id,
        action: 'USER_REGISTERED',
        details: `${user.fullName} signed up via Google`,
      });
    }

    const token = generateToken(user);
    const { passwordHash: _, ...safeUser } = user;

    res.json({
      message: 'Google authentication successful',
      token,
      user: safeUser,
    });
  } catch (error: any) {
    console.error('Google auth error:', error);
    res.status(500).json({ message: 'Unable to sign in with Google. Please try again.' });
  }
}

export async function adminLogin(req: Request, res: Response): Promise<void> {
  try {
    const { credential, email: devEmail } = req.body;

    let verifiedEmail = '';
    let fullName = 'Administrator';
    let avatarUrl: string | null = null;
    let googleId: string | null = null;

    if (credential) {
      if (config.google.clientId) {
        try {
          const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: config.google.clientId,
          });
          const payload = ticket.getPayload();
          if (payload && payload.email) {
            verifiedEmail = payload.email.toLowerCase().trim();
            fullName = payload.name || verifiedEmail;
            avatarUrl = payload.picture || null;
            googleId = payload.sub;
          }
        } catch (err: any) {
          console.error('Google Admin verification error:', err.message);
          res.status(401).json({ message: 'Unable to verify Google credentials.' });
          return;
        }
      } else {
        if (config.isProduction) {
          res.status(503).json({ message: 'Google OAuth is not configured on this server.' });
          return;
        }
        const decoded: any = jwt.decode(credential);
        if (decoded && decoded.email) {
          verifiedEmail = decoded.email.toLowerCase().trim();
          fullName = decoded.name || verifiedEmail;
          avatarUrl = decoded.picture || null;
          googleId = decoded.sub;
        }
      }
    } else if (devEmail) {
      if (config.isProduction) {
        res.status(403).json({ message: 'Direct simulated email login is disabled in production. Please sign in via Google.' });
        return;
      }
      // In development, allow testing the allowlist with simulated verified email
      verifiedEmail = devEmail.toLowerCase().trim();
    }


    if (!verifiedEmail) {
      res.status(400).json({ message: 'No Google identity provided.' });
      return;
    }

    // STRICT CHECK: Is this verified email in ADMIN_EMAILS allowlist?
    const isAuthorized = config.adminEmails.includes(verifiedEmail);

    if (!isAuthorized) {
      res.status(403).json({
        message: 'This Google account is not authorized to access the ProjectHub administrator portal.',
      });
      return;
    }

    // Authorized! Find or create user with role=ADMIN
    let user = await prisma.user.findUnique({
      where: { email: verifiedEmail },
      include: { settings: true },
    });

    if (user) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          role: 'ADMIN',
          googleId: user.googleId || googleId,
          avatarUrl: user.avatarUrl || avatarUrl,
        },
        include: { settings: true },
      });
    } else {
      user = await prisma.user.create({
        data: {
          email: verifiedEmail,
          fullName,
          googleId,
          avatarUrl,
          role: 'ADMIN',
          department: 'Administration',
          year: 'Faculty/Admin',
          settings: {
            create: {
              emailNotifications: true,
              taskAssignedNotify: true,
              invitationNotify: true,
              deadlineReminderNotify: true,
              projectUpdateNotify: true,
            },
          },
        },
        include: { settings: true },
      });
    }

    const token = generateToken(user);
    const { passwordHash: _, ...safeUser } = user;

    await logActivity({
      userId: user.id,
      action: 'ADMIN_LOGIN',
      details: `Administrator ${user.fullName} logged into the portal`,
    });

    res.json({
      message: 'Admin authorization granted',
      token,
      user: safeUser,
    });
  } catch (error: any) {
    console.error('Admin login error:', error);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
}

export async function getMe(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { settings: true },
    });

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const { passwordHash: _, ...safeUser } = user;
    res.json({ user: safeUser });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch user profile' });
  }
}

export function getGoogleAuthUrl(_req: Request, res: Response): void {
  try {
    if (!config.google.clientId) {
      res.status(400).json({ message: 'Google OAuth Client ID is not configured on server.' });
      return;
    }

    const authUrl = googleOAuthClient.generateAuthUrl({
      access_type: 'offline',
      scope: ['openid', 'email', 'profile'],
      prompt: 'select_account',
    });

    res.json({ url: authUrl });
  } catch (error: any) {
    console.error('Error generating Google OAuth URL:', error);
    res.status(500).json({ message: 'Failed to generate Google OAuth URL' });
  }
}

export async function googleOAuthCallback(req: Request, res: Response): Promise<void> {
  try {
    const { code } = req.query;

    if (!code || typeof code !== 'string') {
      res.redirect(`${config.frontendUrl}/login?error=invalid_code`);
      return;
    }

    const { tokens } = await googleOAuthClient.getToken(code);

    if (!tokens.id_token) {
      res.redirect(`${config.frontendUrl}/login?error=no_id_token`);
      return;
    }

    const ticket = await googleOAuthClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: config.google.clientId,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      res.redirect(`${config.frontendUrl}/login?error=invalid_payload`);
      return;
    }

    const email = payload.email.toLowerCase().trim();
    const fullName = payload.name || payload.given_name || email.split('@')[0];
    const avatarUrl = payload.picture || null;
    const googleId = payload.sub;

    const isAdmin = config.adminEmails.includes(email);
    const role = isAdmin ? 'ADMIN' : 'STUDENT';

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ googleId }, { email }],
      },
      include: { settings: true },
    });

    if (user) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: user.googleId || googleId,
          avatarUrl: user.avatarUrl || avatarUrl,
          ...(isAdmin && { role: 'ADMIN' }),
        },
        include: { settings: true },
      });
    } else {
      user = await prisma.user.create({
        data: {
          email,
          fullName,
          googleId,
          avatarUrl,
          role,
          department: isAdmin ? 'Administration' : 'General',
          year: isAdmin ? 'Faculty/Admin' : '1st Year',
          settings: {
            create: {
              emailNotifications: true,
              taskAssignedNotify: true,
              invitationNotify: true,
              deadlineReminderNotify: true,
              projectUpdateNotify: true,
            },
          },
        },
        include: { settings: true },
      });
    }

    const token = generateToken(user);
    const redirectPath = isAdmin ? '/admin/dashboard' : '/dashboard';
    res.redirect(`${config.frontendUrl}${redirectPath}?token=${encodeURIComponent(token)}`);
  } catch (error: any) {
    console.error('Google OAuth callback error:', error.message);
    res.redirect(`${config.frontendUrl}/login?error=oauth_failed`);
  }
}

