"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CheckoutAttempt = exports.Timeslot = exports.ActionItem = exports.Verification = exports.IpVerificationAttempt = exports.WorkSprint = exports.JobBooking = exports.Consultation = exports.Session = exports.User = exports.sequelize = void 0;
const sequelize_typescript_1 = require("sequelize-typescript");
const user_model_1 = require("./user.model");
Object.defineProperty(exports, "User", { enumerable: true, get: function () { return user_model_1.User; } });
const session_model_1 = require("./session.model");
Object.defineProperty(exports, "Session", { enumerable: true, get: function () { return session_model_1.Session; } });
const consultation_model_1 = require("./consultation.model");
Object.defineProperty(exports, "Consultation", { enumerable: true, get: function () { return consultation_model_1.Consultation; } });
const job_booking_model_1 = require("./job_booking.model");
Object.defineProperty(exports, "JobBooking", { enumerable: true, get: function () { return job_booking_model_1.JobBooking; } });
const worksprint_model_1 = require("./worksprint.model");
Object.defineProperty(exports, "WorkSprint", { enumerable: true, get: function () { return worksprint_model_1.WorkSprint; } });
const ipverificationattempt_model_1 = require("./ipverificationattempt.model");
Object.defineProperty(exports, "IpVerificationAttempt", { enumerable: true, get: function () { return ipverificationattempt_model_1.IpVerificationAttempt; } });
const verification_model_1 = require("./verification.model");
Object.defineProperty(exports, "Verification", { enumerable: true, get: function () { return verification_model_1.Verification; } });
const actionitem_model_1 = require("./actionitem.model");
Object.defineProperty(exports, "ActionItem", { enumerable: true, get: function () { return actionitem_model_1.ActionItem; } });
const timeslot_model_1 = require("./timeslot.model");
Object.defineProperty(exports, "Timeslot", { enumerable: true, get: function () { return timeslot_model_1.Timeslot; } });
const checkout_attempts_model_1 = require("./checkout_attempts.model");
Object.defineProperty(exports, "CheckoutAttempt", { enumerable: true, get: function () { return checkout_attempts_model_1.CheckoutAttempt; } });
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
const sequelize = new sequelize_typescript_1.Sequelize({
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
        user_model_1.User,
        session_model_1.Session,
        consultation_model_1.Consultation,
        job_booking_model_1.JobBooking,
        worksprint_model_1.WorkSprint,
        ipverificationattempt_model_1.IpVerificationAttempt,
        verification_model_1.Verification,
        actionitem_model_1.ActionItem,
        timeslot_model_1.Timeslot,
        checkout_attempts_model_1.CheckoutAttempt,
    ], // Add all models here
});
exports.sequelize = sequelize;
