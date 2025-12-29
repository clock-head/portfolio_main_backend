'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('verification_attempts', 'scope', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: 'default_scope',
    });

    await queryInterface.addIndex('verification_attempts', ['ip', 'scope'], {
      unique: true,
      name: 'verificationattempts_ip_scope_unique_index',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('verification_attempts', 'scope');
    await queryInterface.removeIndex(
      'verification_attempts',
      'verificationattempts_ip_scope_unique_index'
    );
  },
};
