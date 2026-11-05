'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        let operation = 'work sprint function and trigger migration';

        operation = 'add title and description columns to work_sprints table.';

        await queryInterface.addColumn(
          'work_sprints',
          'title',
          {
            type: Sequelize.STRING,
            allowNull: true,
          },
          { transaction },
        );

        await queryInterface.addColumn(
          'work_sprints',
          'description',
          {
            type: Sequelize.STRING,
            allowNull: true,
          },
          { transaction },
        );

        operation = 'setting default work_sprint title.';

        await queryInterface.sequelize.query(
          `
          UPDATE work_sprints
          SET title = sprint_date::text
            || ' '
            || to_char(sprint_start_time, 'HH24:MI')
            || ' - '
            || to_char(sprint_end_time, 'HH24:MI')
            WHERE title IS NULL
          `,
          { transaction },
        );

        operation = 'setting work_sprints title to not null';

        await queryInterface.changeColumn(
          'work_sprints',
          'title',
          {
            type: Sequelize.STRING,
            allowNull: false,
          },
          { transaction },
        );
      } catch (error) {
        console.error('migration error at: ', operation);
        console.error('Error details: ', error);
        throw error;
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      let operation = 'starting reverse migration.';
      operation = 'removing title and description columns.';
      await queryInterface.sequelize.removeColumn('work_sprints', 'title', {
        transaction,
      });
      await queryInterface.sequelize.removeColumn(
        'work_sprints',
        'description',
        { transaction },
      );
    });
  },
};
