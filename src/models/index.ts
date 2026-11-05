import { Sequelize } from 'sequelize-typescript';
import { User } from './user.model';
import { Session } from './session.model';
import { Consultation } from './consultation.model';
import { JobBooking } from './job_booking.model';
import { WorkSprint } from './worksprint.model';
import { VerificationAttempt } from './verificationattempt.model';
import { Verification } from './verification.model';
import { ActionItem } from './actionitem.model';
import { Timeslot } from './timeslot.model';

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
      host: process.env.LOCAL_DB_HOST,
      port: Number(process.env.LOCAL_DB_PORT || 5432),
      username: process.env.LOCAL_DB_USER,
      password: process.env.LOCAL_DB_PASSWORD,
      database: isTestEnvironment
        ? process.env.TEST_DB_NAME
        : process.env.DEV_DB_NAME,
      ssl: process.env.LOCAL_DB_SSL === 'true',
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
    ssl:
      databaseConfig.ssl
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
    VerificationAttempt,
    Verification,
    ActionItem,
    Timeslot,
  ], // Add all models here
});

export {
  sequelize,
  User,
  Session,
  Consultation,
  JobBooking,
  WorkSprint,
  VerificationAttempt,
  Verification,
  ActionItem,
  Timeslot,
};
