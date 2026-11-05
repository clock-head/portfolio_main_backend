'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting migrations';

    await queryInterface.sequelize.transaction(async (transaction) => {
      operation = 'removing index ip scope index';
      await queryInterface.removeIndex(
        'verification_attempts',
        'verificationattempts_ip_scope_unique_index',
        { transaction },
      );
    });
  },

  async down(queryInterface, Sequelize) {
    let operation = 'starting reverse migration';

    await queryInterface.sequelize.transaction(async (transaction) => {
      operation = 'add ip scope index';
      await queryInterface.addIndex(
        'verification_attempts',
        ['ip', 'scope'],
        'verificationattempts_ip_scope_unique_index',
        { transaction },
      );
    });
  },
};
