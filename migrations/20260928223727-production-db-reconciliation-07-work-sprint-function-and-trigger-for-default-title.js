'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        let operation = 'work sprint function and trigger migration';

        operation = 'add title and description columns to work_sprints table.';

        await queryInterface.sequelize.query(
          `
          ALTER TABLE "work_sprints"
            ADD COLUMN IF NOT EXISTS "title" VARCHAR(255),
            ADD COLUMN IF NOT EXISTS "description" TEXT;
          `,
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
    // Migration 02 owns these columns. This reconciliation migration only
    // ensures they exist and normalizes their data, so it has no independent
    // schema object to remove.
  },
};
