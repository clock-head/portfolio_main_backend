import { Sequelize } from 'sequelize-typescript';
import { User } from './user.model';
import { Session } from './session.model';
import { Consultation } from './consultation.model';
import { JobBooking } from './job_booking.model';
import { WorkSprint } from './worksprint.model';
import { IpVerificationAttempt } from './ipverificationattempt.model';
import { Verification } from './verification.model';
import { ActionItem } from './actionitem.model';
import { Timeslot } from './timeslot.model';
import { CheckoutAttempt } from './checkout_attempts.model';

const dotenv = require('dotenv');
dotenv.config();

const isTestEnvironment = process.env.NODE_ENV === 'test';
const isProductionEnvironment = process.env.NODE_ENV === 'production';

const databaseConfig = isProductionEnvironment
  ? {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 5432),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: process.env.DB_SSL === 'true',
    }
  : {
      host: process.env.DEV_DB_HOST,
      port: Number(process.env.DEV_DB_PORT || 5432),
      username: process.env.DEV_DB_USER,
      password: process.env.DEV_DB_PASSWORD,
      database: isTestEnvironment
        ? process.env.TEST_DB_NAME
        : process.env.DEV_DB_NAME,
      ssl: process.env.DEV_DB_SSL === 'true',
    };

const sequelize = new Sequelize({
  dialect: 'postgres',
  host: databaseConfig.host,
  port: databaseConfig.port,
  username: databaseConfig.username,
  password: databaseConfig.password,
  database: databaseConfig.database,
  logging: false,
  dialectOptions: {
    ssl: databaseConfig.ssl
      ? {
          require: true,
          rejectUnauthorized: false,
        }
      : false,
    keepAlive: true,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  },
  models: [
    User,
    Session,
    Consultation,
    JobBooking,
    WorkSprint,
    IpVerificationAttempt,
    Verification,
    ActionItem,
    Timeslot,
    CheckoutAttempt,
  ], // Add all models here
});

export {
  sequelize,
  User,
  Session,
  Consultation,
  JobBooking,
  WorkSprint,
  IpVerificationAttempt,
  Verification,
  ActionItem,
  Timeslot,
  CheckoutAttempt,
};
