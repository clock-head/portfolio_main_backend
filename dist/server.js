"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const app_1 = require("./app");
const models_1 = require("./models");
async function startServer() {
    await models_1.sequelize.authenticate();
    const port = process.env.PORT || 4000;
    app_1.app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}`);
    });
}
startServer().catch((error) => {
    console.error('Server bootstrap failed:', error);
    process.exitCode = 1;
});
