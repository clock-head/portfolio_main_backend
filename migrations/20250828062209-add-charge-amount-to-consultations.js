'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('consultations', 'charge_amount', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'charge_amount',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('consultations', 'charge_amount');
  },
};
