'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('consultations', 'is_paid', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_paid',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('consultations', 'is_paid');
  },
};
