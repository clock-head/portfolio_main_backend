'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting set not null migration.';
    try {
      await queryInterface.sequelize.transaction(async (transaction) => {
        operation = 'altering user_id column in sessions';
        await queryInterface.sequelize.query(
          `
          ALTER TABLE "sessions" ALTER COLUMN "user_id" SET NOT NULL;
          `,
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
    let operation = 'starting drop not null constraint migration.';
    try {
      await queryInterface.sequelize.transaction(async (transaction) => {
        operation = 'dropping not null user_id constraint.';
        await queryInterface.sequelize.query(
          `
            ALTER TABLE "sessions" ALTER COLUMN "user_id" DROP NOT NULL;
          `,
          { transaction },
        );
      });
    } catch (error) {
      console.error('migration error at: ', operation);
      throw error;
    }
  },
};
