'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting db migrations.';

    try {
      await queryInterface.sequelize.transaction(async (transaction) => {
        operation = 'remove consultant_id column from users table.';
        await queryInterface.removeColumn('users', 'consultant_id', {
          transaction,
        });

        operation = 'adding admin_id column to users table.';
        await queryInterface.addColumn(
          'users',
          'admin_id',
          {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: {
              model: 'users',
              key: 'user_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL',
          },
          { transaction },
        );
      });
    } catch (error) {
      console.error('error migration at: ', operation);
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    let operation = 'starting reverse db migrations.';
    try {
      await queryInterface.sequelize.transaction(async (transaction) => {
        operation = 'add consultant_id column to users table.';
        await queryInterface.addColumn('users', 'consultant_id', {
          type: Sequelize.INTEGER,
          allowNull: true,
          references: {
            model: 'users',
            key: 'user_id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        });
      });
    } catch (error) {
      console.error('error migrating at: ', operation);
      throw error;
    }
  },
};
