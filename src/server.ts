import 'dotenv/config';
import { app } from './app';
import { sequelize } from './models';

async function startServer() {
  await sequelize.authenticate();

  const port = process.env.PORT || 4000;
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Server bootstrap failed:', error);
  process.exitCode = 1;
});
