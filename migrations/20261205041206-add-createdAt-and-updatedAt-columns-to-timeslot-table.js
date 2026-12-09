'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting migration';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'adding created_at column to timeslots table.';
        await queryInterface.addColumn(
          'timeslots',
          'created_at',
          {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
          },
          { transaction },
        );

        operation = 'adding updated_at column to timeslots table.';
        await queryInterface.addColumn(
          'timeslots',
          'updated_at',
          {
            type: Sequelize.DATE,
            allowNull: true,
          },
          { transaction },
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
        operation = 'removing created_at column from timeslots table.';
        await queryInterface.removeColumn('timeslots', 'created_at', {
          transaction,
        });

        operation = 'removing updated_at column from timeslots table.';
        await queryInterface.removeColumn('timeslots', 'updated_at', {
          transaction,
        });
      } catch (error) {
        console.error('down migration failed at: ', operation);
        throw error;
      }
    });
  },
};
