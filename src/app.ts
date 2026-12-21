const express = require('express');
const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const cookieParser = require('cookie-parser');
const cors = require('cors');
import bodyParser from 'body-parser';
import { NextFunction, Request, Response } from 'express';
import 'reflect-metadata';
import { sequelize } from './models';
import stripeWebhookRouter from './routes/stripeWebhook.route';
import { errorHandler } from './middleware/errorHandler';

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const consultationRoutes = require('./routes/consultationRoutes');
const worksprintRoutes = require('./routes/worksprintRoutes');
const clientRoutes = require('./routes/clientRoutes');
const actionItemRoutes = require('./routes/actionItemRoutes');

export const app = express();
app.set('trust proxy', 'loopback');

const sessionStore = new SequelizeStore({
  db: sequelize,
  table: 'Session',
});

const corsOrigins =
  process.env.NODE_ENV === 'production'
    ? [
        process.env.FRONTEND_DOMAIN,
        process.env.FRONTEND_ORIGIN,
        process.env.FRONTEND_SUBDOMAIN,
        process.env.FRONTEND_ADMIN_SUBDOMAIN,
      ].filter((origin): origin is string => Boolean(origin))
    : (
        process.env.DEV_FRONTEND_ORIGINS ||
        'http://localhost:5173,http://localhost:5174'
      )
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);

if (corsOrigins.length === 0) {
  throw new Error('A production frontend origin must be configured.');
}

const corsOptions = {
  origin: (
    requestOrigin: string | undefined,
    callback: (error: Error | null, allow?: boolean) => void,
  ) => {
    callback(null, !requestOrigin || corsOrigins.includes(requestOrigin));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'idempotency-key',
  ],
};

app.use(
  '/api/stripe/webhook',
  bodyParser.raw({ type: 'application/json' }),
  stripeWebhookRouter,
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, httpOnly: true, maxAge: 24 * 60 * 60 * 1000 },
  }),
);

app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/work-sprints', worksprintRoutes);
app.use('/api/action-items', actionItemRoutes);
app.use(errorHandler);
