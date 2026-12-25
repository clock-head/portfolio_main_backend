'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting migration.';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'renaming table to ip_verification_attempt_id';

        await queryInterface.renameTable(
          'verification_attempts',
          'ip_verification_attempts',
          {
            transaction,
          },
        );
        operation = 'adding ip_verification_id column.';

        await queryInterface.addColumn(
          'ip_verification_attempts',
          'ip_verification_attempt_id',
          {
            type: Sequelize.INTEGER,
            primaryKey: true,
            allowNull: true,
            autoIncrement: true,
          },
          {
            transaction,
          },
        );
      } catch (error) {
        console.error('error running operation: ', error);
        throw error;
      }
    });
  },

  async down(queryInterface, Sequelize) {
    let operation = 'starting migration';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'rollback rename table.';
        await queryInterface.renameTable(
          'ip_verification_attempts',
          'verification_attempts',
          { transaction },
        );

        operation = 'removing ip_verification_id column';
        await queryInterface.removeColumn(
          'ip_verification_attempts',
          'ip_verification_attempt_id',
          { transaction },
        );
      } catch (error) {
        console.error('error running operation: ', error);
        throw error;
      }
    });
  },
};
