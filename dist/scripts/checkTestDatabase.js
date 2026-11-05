"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const models_1 = require("../models");
async function checkTestDatabase() {
    const target = {
        host: models_1.sequelize.config.host,
        port: models_1.sequelize.config.port,
        database: models_1.sequelize.getDatabaseName(),
    };
    console.log('Test database target:', target);
    await models_1.sequelize.authenticate();
    console.log('Test database connection successful.');
}
checkTestDatabase()
    .catch((error) => {
    console.error('Test database connection failed:', error.message);
    process.exitCode = 1;
})
    .finally(async () => {
    await models_1.sequelize.close();
});
