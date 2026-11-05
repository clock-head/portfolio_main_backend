import { sequelize } from '../src/models';

beforeAll(async () => {
  const databaseName = sequelize.getDatabaseName();
  const isTestDatabase = /(^|[_-])test($|[_-])/i.test(databaseName);

  if (process.env.NODE_ENV !== 'test' || !isTestDatabase) {
    throw new Error(
      `Refusing destructive test setup for database "${databaseName}". ` +
        'NODE_ENV must be "test" and the database name must contain a standalone "test" segment.'
    );
  }

  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});
