'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // await queryInterface.sequelize.transaction(async (transaction) => {
    //   await queryInterface.addConstraint('checkout_attempts', {
    //     fields: ['checkout_attempt_id'],
    //     type: 'primary key',
    //     name: 'checkout_attempt_pkey',
    //     transaction,
    //   });
    // });
    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        const [rows] = await queryInterface.sequelize.query(
          `
            SELECT 1
            FROM pg_constraint
            WHERE conrelid = 'checkout_attempts'::regclass
              AND contype = 'p';
          `,
          { transaction },
        );

        if (rows.length === 0) {
          await queryInterface.addConstraint('checkout_attempts', {
            fields: ['checkout_attempt_id'],
            type: 'primary key',
            name: 'checkout_attempts_checkout_attempt_id_repair_pkey',
            transaction,
          });
        }
      } catch (error) {
        console.error('error failed at operation: ', error);
        throw error;
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        const [rows] = await queryInterface.sequelize.query(
          `
            SELECT 1
            FROM pg_constraint
            WHERE conrelid = 'checkout_attempts'::regclass
              AND conname = 
                'checkout_attempts_checkout_attempt_id_repair_pkey'
              AND contype = 'p';
            `,
          { transaction },
        );

        if (rows.length > 0) {
          await queryInterface.removeConstraint(
            'checkout_attempts',
            'checkout_attempts_checkout_attempt_id_repair_pkey',
            { transaction },
          );
        }
      } catch (error) {
        console.error('operation failed at: ', error);
        throw error;
      }
    });
  },
};
