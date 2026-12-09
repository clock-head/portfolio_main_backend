'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting migration';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'adding created_at column to checkout_attempts table.';
        await queryInterface.addColumn(
          'checkout_attempts',
          'created_at',
          {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
          },
          { transaction },
        );

        operation = 'adding updated_at column to checkout_attempts table';

        await queryInterface.addColumn(
          'checkout_attempts',
          'updated_at',
          {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
          },
          {
            transaction,
          },
        );
      } catch (error) {
        console.error('error running: ', operation);
        throw error;
      }
    });
  },

  async down(queryInterface, Sequelize) {
    let operation = 'starting rollback.';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'remove created_at column.';
        await queryInterface.removeColumn('checkout_attempts', 'created_at', {
          transaction,
        });

        operation = 'remove udpated_at column.';
        await queryInterface.removeColumn('checkout_attempts', 'updated_at', {
          transaction,
        });
      } catch (error) {
        console.error('error running: ', operation);
        throw error;
      }
    });
  },
};
