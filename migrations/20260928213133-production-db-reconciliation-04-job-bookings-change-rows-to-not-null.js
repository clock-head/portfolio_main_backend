'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      let operation = 'starting set not null migration.';
      await queryInterface.sequelize.transaction(async (transaction) => {
        operation = 'altering user_id';
        await queryInterface.sequelize.query(
          `
          ALTER TABLE "job_bookings" ALTER COLUMN "user_id" SET NOT NULL;
        `,
          { transaction },
        );

        operation = 'altering revised.';
        await queryInterface.sequelize.query(
          `
          ALTER TABLE "job_bookings" ALTER COLUMN "revised" SET NOT NULL;
        `,
          { transaction },
        );

        operation = 'altering status';
        await queryInterface.sequelize.query(
          `
          ALTER TABLE "job_bookings" ALTER COLUMN "status" SET NOT NULL;
        `,
          { transaction },
        );

        operation = 'altering locked in.';
        await queryInterface.sequelize.query(
          ` ALTER TABLE "job_bookings" ALTER COLUMN "locked_in" SET NOT NULL;`,
          { transaction },
        );
      });
    } catch (error) {
      console.error('migration error at: ', operation);
      console.error('Error details: ', error);
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    let operation = 'starting reverse migration.';

    try {
      await queryInterface.sequelize.transaction(async (transaction) => {
        operation = 'dropping user_id not null constraint.';
        await queryInterface.sequelize.query(
          `
          ALTER TABLE "job_bookings" ALTER COLUMN "user_id" DROP NOT NULL;
        `,
          { transaction },
        );

        operation = 'dropping revised not null constraint.';
        await queryInterface.sequelize.query(
          `
          ALTER TABLE "job_bookings" ALTER COLUMN "revised" DROP NOT NULL;
        `,
          { transaction },
        );

        operation = 'dropping status not null constraint.';
        await queryInterface.sequelize.query(
          `ALTER TABLE "job_bookings" ALTER COLUMN "status" DROP NOT NULL;`,
          { transaction },
        );

        operation = 'dropping locked_in not null constraint.';
        await queryInterface.sequelize.query(
          `
          ALTER TABLE "job_bookings" ALTER COLUMN "locked_in" DROP NOT NULL;
          `,
          { transaction },
        );
      });
    } catch (error) {
      console.error(`Error during migration: ${operation}`, error);
      throw error;
    }
  },
};
