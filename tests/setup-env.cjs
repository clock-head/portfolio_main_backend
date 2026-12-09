const path = require('node:path');
require('dotenv').config();
const {
  DEV_DB_HOST,
  DEV_DB_PORT,
  DEV_DB_USER,
  DEV_DB_PASSWORD,
  TEST_DB_NAME,
  FRONTEND_DOMAIN,
} = process.env;

if (
  !DEV_DB_HOST ||
  !DEV_DB_PORT ||
  !DEV_DB_USER ||
  !DEV_DB_PASSWORD ||
  !TEST_DB_NAME
) {
  throw new Error('Missing test database connection settings.');
}

if (!FRONTEND_DOMAIN) {
  throw new Error('Missing test frontend_domain placeholder.');
}

if (process.env.NODE_ENV !== 'test') {
  throw new Error('not using test environment variables.');
}

process.env.DATABASE_URL =
  `postgresql://${encodeURIComponent(DEV_DB_USER)}` +
  `:${encodeURIComponent(DEV_DB_PASSWORD)}` +
  `@${DEV_DB_HOST}:${DEV_DB_PORT}/${encodeURIComponent(TEST_DB_NAME)}`;
