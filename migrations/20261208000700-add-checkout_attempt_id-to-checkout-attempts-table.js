'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting migration.';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation =
          'adding checkout_attempt_id field to checkout_attempts table.';

        await queryInterface.addColumn(
          'checkout_attempts',
          'checkout_attempt_id',
          {
            type: Sequelize.INTEGER,
            primaryKey: true,
            allowNull: false,
            autoIncrement: true,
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
    await queryInterface.removeColumn(
      'checkout_attempts',
      'checkout_attempt_id',
      { transaction },
    );
  },
};
