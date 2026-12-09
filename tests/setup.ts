import { sequelize } from '../src/models';
import {
  afterEach,
  beforeEach,
  beforeAll,
  afterAll,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';

beforeAll(async () => {
  const databaseName = sequelize.getDatabaseName();
  const isTestDatabase = /(^|[_-])test($|[_-])/i.test(databaseName);

  if (process.env.NODE_ENV !== 'test' || !isTestDatabase) {
    throw new Error(`not using test database.`);
  }

  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});
