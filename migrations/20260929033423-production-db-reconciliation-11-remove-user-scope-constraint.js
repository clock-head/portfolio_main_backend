'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting migration';

    try {
      await queryInterface.sequelize.transaction(async (transaction) => {
        operation =
          'change id to verification_attempt_id in verification_attempts table.';
        await queryInterface.renameColumn(
          'verification_attempts',
          'id',
          'verification_attempt_id',
          { transaction },
        );

        operation = 'removing user scope constraint.';
        await queryInterface.removeIndex(
          'verification_attempts',
          'verificationattempts_ip_scope_unique_index',
          { transaction },
        );
      });
    } catch (error) {
      console.error('migration error occured at: ', operation);
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    let operation = 'starting reverse migration.';

    try {
      await queryInterface.sequelize.transaction(async (transaction) => {
        operation = 'change verification_id back to id';
        await queryInterface.renameColumn(
          'verification_attempts',
          'verification_attempt_id',
          'id',
          { transaction },
        );

        operation = 'removing ip scope index';
        await queryInterface.addIndex(
          'verification_attempts',
          ['ip', 'scope'],
          {
            name: 'verificationattempts_ip_scope_unique_index',
            transaction,
          },
        );
      });
    } catch (error) {
      console.error('reverse migration failed at: ', operation);
      throw error;
    }
  },
};
