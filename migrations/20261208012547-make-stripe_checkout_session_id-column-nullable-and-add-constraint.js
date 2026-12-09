'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting migration.';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'allowing stripe_checkout_session_id column to be null.';
        await queryInterface.changeColumn(
          'checkout_attempts',
          'stripe_checkout_session_id',
          {
            type: Sequelize.STRING(255),
            allowNull: true,
          },
          { transaction },
        );

        operation =
          'adding Stripe session constraint so that one stripe_session_id corresponds to one checkout_attempt';
        await queryInterface.addConstraint('checkout_attempts', {
          fields: ['stripe_checkout_session_id'],
          type: 'unique',
          name: 'checkout_attempts_stripe_session_id_key',
          transaction,
        });
      } catch (error) {
        console.error('error running: ', operation);
        throw error;
      }
    });
  },

  async down(queryInterface, Sequelize) {
    let operation = 'starting reverse migration.';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'removing stripe session ID unique constraint.';
        await queryInterface.removeConstraint(
          'checkout_attempts',
          'checkout_attempts_stripe_session_id_key',
          { transaction },
        );

        operation =
          'restoring stripe_checkout_session_id as a non-nullable column.';
        await queryInterface.changeColumn(
          'checkout_attempts',
          'stripe_checkout_session_id',
          {
            type: Sequelize.STRING(255),
            allowNull: false,
          },
          { transaction },
        );
      } catch (error) {
        console.error('error reversing: ', operation);
        throw error;
      }
    });
  },
};
