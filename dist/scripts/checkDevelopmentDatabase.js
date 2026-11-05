"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const models_1 = require("../models");
async function checkDevelopmentDatabase() {
    if (process.env.NODE_ENV !== 'development') {
        throw new Error('Refusing development database check: NODE_ENV must be "development".');
    }
    const expectedDatabase = process.env.DEV_DB_NAME;
    if (!expectedDatabase) {
        throw new Error('DEV_DB_NAME is required.');
    }
    const target = {
        host: models_1.sequelize.config.host,
        port: models_1.sequelize.config.port,
        database: models_1.sequelize.getDatabaseName(),
    };
    console.log('Development database target:', target);
    await models_1.sequelize.authenticate();
    const [identity] = await models_1.sequelize.query(`SELECT
       current_database() AS database,
       current_user AS "user"`, { type: sequelize_1.QueryTypes.SELECT });
    if (identity.database !== expectedDatabase) {
        throw new Error(`Connected to database "${identity.database}" instead of expected development database "${expectedDatabase}".`);
    }
    console.log('Development database connection successful:', identity);
}
checkDevelopmentDatabase()
    .catch((error) => {
    console.error('Development database connection failed:', error.message);
    process.exitCode = 1;
})
    .finally(async () => {
    await models_1.sequelize.close();
});
