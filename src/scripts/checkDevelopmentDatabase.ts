import { QueryTypes } from 'sequelize';
import { sequelize } from '../models';

type ConnectionIdentity = {
  database: string;
  user: string;
};

async function checkDevelopmentDatabase() {
  if (process.env.NODE_ENV !== 'development') {
    throw new Error(
      'Refusing development database check: NODE_ENV must be "development".'
    );
  }

  const expectedDatabase = process.env.DEV_DB_NAME;
  if (!expectedDatabase) {
    throw new Error('DEV_DB_NAME is required.');
  }

  const target = {
    host: sequelize.config.host,
    port: sequelize.config.port,
    database: sequelize.getDatabaseName(),
  };

  console.log('Development database target:', target);
  await sequelize.authenticate();

  const [identity] = await sequelize.query<ConnectionIdentity>(
    `SELECT
       current_database() AS database,
       current_user AS "user"`,
    { type: QueryTypes.SELECT }
  );

  if (identity.database !== expectedDatabase) {
    throw new Error(
      `Connected to database "${identity.database}" instead of expected development database "${expectedDatabase}".`
    );
  }

  console.log('Development database connection successful:', identity);
}

checkDevelopmentDatabase()
  .catch((error) => {
    console.error('Development database connection failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close();
  });
