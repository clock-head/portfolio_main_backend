'use strict';

const actionItemTemplates = [
  {
    title: 'Development seed: prepare sprint brief',
    description: 'Prepare the objectives and supporting material for the next work sprint.',
    occurred_at: null,
    completed_at: null,
    due_at: new Date('2026-08-19T08:30:00+10:00'),
  },
  {
    title: 'Development seed: review consultation notes',
    description: 'Review consultation notes and capture the follow-up work.',
    occurred_at: new Date('2026-08-18T18:30:00+10:00'),
    completed_at: null,
    due_at: new Date('2026-08-18T22:00:00+10:00'),
  },
  {
    title: 'Development seed: publish completed deliverable',
    description: 'Publish the completed sprint deliverable to the development workspace.',
    occurred_at: new Date('2026-08-18T09:00:00+10:00'),
    completed_at: new Date('2026-08-18T09:45:00+10:00'),
    due_at: new Date('2026-08-18T10:00:00+10:00'),
  },
  {
    title: 'Development seed: follow up overdue task',
    description: 'Follow up an intentionally overdue action item used for dashboard testing.',
    occurred_at: null,
    completed_at: null,
    due_at: new Date('2026-08-17T17:00:00+10:00'),
  },
  {
    title: 'Development seed: triage unassigned idea',
    description: 'An action item without a work sprint, used to test the nullable relationship.',
    occurred_at: null,
    completed_at: null,
    due_at: null,
  },
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      const workSprints = await queryInterface.sequelize.query(
        'SELECT work_sprint_id FROM work_sprints ORDER BY sprint_date ASC, sprint_start_time ASC',
        {
          type: Sequelize.QueryTypes.SELECT,
          transaction,
        }
      );

      if (workSprints.length === 0) {
        throw new Error(
          'Cannot seed action items: at least one development work sprint is required.'
        );
      }

      const timestamp = new Date();
      const actionItems = actionItemTemplates.map((template, index) => ({
        ...template,
        work_sprint_id:
          index === actionItemTemplates.length - 1
            ? null
            : workSprints[index % workSprints.length].work_sprint_id,
        created_at: timestamp,
        updated_at: timestamp,
        deleted_at: null,
      }));

      await queryInterface.bulkInsert('action_items', actionItems, {
        transaction,
      });
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete(
        'action_items',
        {
          title: {
            [Sequelize.Op.in]: actionItemTemplates.map(({ title }) => title),
          },
        },
        { transaction }
      );
    });
  },
};
