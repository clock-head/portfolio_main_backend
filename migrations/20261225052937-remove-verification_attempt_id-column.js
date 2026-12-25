'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting migration.';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'removing verification_attempt_id column.';

        await queryInterface.removeColumn(
          'ip_verification_attempts',
          'verification_attempt_id',
          { transaction },
        );

        operation = 'making ip_verification_attempt_id NOT NULL.';

        await queryInterface.changeColumn(
          'ip_verification_attempts',
          'ip_verification_attempt_id',
          {
            type: Sequelize.INTEGER,
            allowNull: false,
          },
          { transaction },
        );
      } catch (error) {
        console.error('error running transaction: ', error);
        throw error;
      }
    });
  },

  async down(queryInterface, Sequelize) {
    let operation = 'starting rollback migration.';
    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'rolling back removal of verification_attempt_id column.';

        await queryInterface.removeColumn(
          'ip_verification_attempts',
          'verification_attempt_id',
          { transaction },
        );

        operation = 'rollback making ip_verification_attempt_id NOT NULL.';

        await queryInterface.changeColumn(
          'ip_verification_attempts',
          'ip_verification_attempt_id',
          {
            type: Sequelize.INTEGER,
            allowNull: true,
          },
          { transaction },
        );
      } catch (error) {
        console.error(
          'error running rollback migrations at operation: ',
          operation,
        );
        throw error;
      }
    });
  },
};
