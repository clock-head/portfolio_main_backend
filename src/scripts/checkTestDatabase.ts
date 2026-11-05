import { sequelize } from '../models';

async function checkTestDatabase() {
  const target = {
    host: sequelize.config.host,
    port: sequelize.config.port,
    database: sequelize.getDatabaseName(),
  };

  console.log('Test database target:', target);
  await sequelize.authenticate();
  console.log('Test database connection successful.');
}

checkTestDatabase()
  .catch((error) => {
    console.error('Test database connection failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close();
  });
