'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting migrations';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'creating checkout_attempts table';
        await queryInterface.createTable(
          'checkout_attempts',
          {
            consultation_id: {
              type: Sequelize.INTEGER,
              allowNull: false,
              references: {
                model: 'consultations',
                key: 'consultation_id',
              },
              onUpdate: 'CASCADE',
              onDelete: 'CASCADE',
            },
            stripe_checkout_session_id: {
              type: Sequelize.STRING(255),
              allowNull: false,
            },
            amount: {
              type: Sequelize.INTEGER,
              allowNull: false,
            },
            currency: {
              type: Sequelize.ENUM('USD', 'AUD', 'GBP'),
              allowNull: false,
            },
            payment_status: {
              type: Sequelize.ENUM('paid', 'unpaid', 'no_payment_required'),
              allowNull: false,
            },
            booking_outcome: {
              type: Sequelize.ENUM('secured', 'pending'),
              allowNull: false,
            },
          },
          { transaction },
        );
      } catch (error) {
        console.error(`Error during ${operation}: `, error);
        throw error;
      }
    });
  },

  async down(queryInterface, Sequelize) {
    let operation = 'starting rollback';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'dropping checkout_attempts table';
        await queryInterface.dropTable('checkout_attempts', { transaction });
      } catch (error) {
        console.error(`Error during ${operation}: `, error);
        throw error;
      }
    });
  },
};
