'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        await queryInterface.removeColumn('users', 'email_verification_token', {
          transaction,
        });
        await queryInterface.removeColumn(
          'users',
          'email_verification_expires_at',
          { transaction },
        );
        await queryInterface.removeColumn('users', 'verification_attempts', {
          transaction,
        });
      } catch (error) {
        console.error('migration error at: ', operation);
        console.error('Error details: ', error);
        throw error;
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn(
        'users',
        'email_verification_token',
        {
          type: Sequelize.STRING,
          allowNull: true,
        },
        { transaction },
      );
      await queryInterface.addColumn(
        'users',
        'email_verification_expires_at',
        {
          type: Sequelize.DATE,
          allowNull: true,
        },
        { transaction },
      );
      await queryInterface.addColumn(
        'users',
        'verification_attempts',
        {
          type: Sequelize.INTEGER,
          defaultValue: 0,
        },
        { transaction },
      );
    });
  },
};
