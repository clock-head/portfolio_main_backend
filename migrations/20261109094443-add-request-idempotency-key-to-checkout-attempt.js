'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting migration';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'adding request_key column in checkout attempts table.';
        await queryInterface.addColumn(
          'checkout_attempts',
          'request_key',
          {
            type: Sequelize.UUID,
            allowNull: false,
          },
          { transaction },
        );

        operation =
          'adding unique constraint on consultation_id and request_key';

        await queryInterface.addConstraint('checkout_attempts', {
          fields: ['request_key', 'consultation_id'],
          type: 'unique',
          name: 'unique_consultation_id_request_idempotency_key',
          transaction,
        });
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
        await queryInterface.removeConstraint(
          'checkout_attempts',
          'unique_consultation_id_request_idempotency_key',
          { transaction },
        );

        await queryInterface.removeColumn('checkout_attempts', 'request_key', {
          transaction,
        });
      } catch (error) {
        console.error('down migration failed at: ', operation);
        throw error;
      }
    });
  },
};
