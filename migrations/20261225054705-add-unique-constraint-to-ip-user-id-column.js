'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting migration.';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'adding unique constraint to ip and user_id combination.';

        await queryInterface.addConstraint('ip_verification_attempts', {
          fields: ['ip', 'user_id'],
          type: 'unique',
          name: 'unique_ip_user_id ',
          transaction,
        });
      } catch (error) {
        console.error('error running migration at operation: ', operation);
        throw error;
      }
    });
  },

  async down(queryInterface, Sequelize) {
    let operation = 'starting rollback.';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation =
          'rollback adding unique constraint to ip and user_id combination.';

        await queryInterface.removeConstraint(
          'ip_verification_attempts',
          'unique_ip_user_id',
          { transaction },
        );
      } catch (error) {
        console.error('error running rollback at operation: ', operation);
        throw error;
      }
    });
  },
};
