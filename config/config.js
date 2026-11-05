require('dotenv').config();

module.exports = {
  development: {
    username: process.env.DEV_DB_USER,
    password: process.env.DEV_DB_PASSWORD,
    database: process.env.DEV_DB_NAME,
    host: process.env.DEV_DB_HOST,
    port: process.env.DEV_DB_PORT,
    dialect: 'postgres',
    dialectOptions: {
      ssl:
        process.env.DEV_DB_SSL === 'true'
          ? { require: true, rejectUnauthorized: false }
          : false,
    },
    logging: false,
  },
  staging: {
    username: process.env.STAGING_DB_USER,
    password: process.env.STAGING_DB_PASSWORD,
    database: process.env.STAGING_DB,
    host: process.env.STAGING_DB_HOST,
    port: process.env.STAGING_DB_PORT,
    dialect: 'postgres',
    dialectOptions: {
      ssl:
        process.env.STAGING_DB_SSL === 'true'
          ? { require: true, rejectUnauthorized: false }
          : false,
    },
    logging: false,
  },

  test: {
    username: process.env.LOCAL_DB_USER,
    password: process.env.LOCAL_DB_PASSWORD,
    database: process.env.TEST_DB_NAME,
    host: process.env.LOCAL_DB_HOST,
    port: process.env.LOCAL_DB_PORT,
    dialect: 'postgres',
    dialectOptions: {
      ssl:
        process.env.LOCAL_DB_SSL === 'true'
          ? { require: true, rejectUnauthorized: false }
          : false,
    },
    logging: false,
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    dialectOptions: {
      ssl:
        process.env.DB_SSL === 'true'
          ? { require: true, rejectUnauthorized: false }
          : false,
      keepAlive: true,
    },
    logging: false,
  },
};
