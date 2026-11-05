"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const models_1 = require("../models");
async function checkDevelopmentDatabase() {
    const target = {
        host: models_1.sequelize.config.host,
        port: models_1.sequelize.config.port,
        database: models_1.sequelize.getDatabaseName(),
    };
    console.log('Development database target:', target);
    await models_1.sequelize.authenticate();
    console.log('Development database connection successful.');
}
checkDevelopmentDatabase()
    .catch((error) => {
    console.error('Development database connection failed:', error.message);
    process.exitCode = 1;
})
    .finally(async () => {
    await models_1.sequelize.close();
});
