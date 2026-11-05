'use strict';

const futureActionItemTemplates = [
  {
    title: 'Development seed: prepare August 20 agenda',
    description: 'Prepare the agenda and supporting notes for the August 20 work sprint.',
    due_at: new Date('2026-08-20T09:00:00+10:00'),
  },
  {
    title: 'Development seed: review August 21 deliverables',
    description: 'Review the deliverables scheduled for completion on August 21.',
    due_at: new Date('2026-08-21T15:00:00+10:00'),
  },
  {
    title: 'Development seed: prepare weekly follow-up',
    description: 'Prepare the follow-up actions for the following development week.',
    due_at: new Date('2026-08-24T10:30:00+10:00'),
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
          'Cannot seed future action items: at least one development work sprint is required.'
        );
      }

      const timestamp = new Date();

      await queryInterface.bulkInsert(
        'action_items',
        futureActionItemTemplates.map((template, index) => ({
          ...template,
          work_sprint_id:
            workSprints[index % workSprints.length].work_sprint_id,
          occurred_at: null,
          completed_at: null,
          created_at: timestamp,
          updated_at: timestamp,
          deleted_at: null,
        })),
        { transaction }
      );
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete(
        'action_items',
        {
          title: {
            [Sequelize.Op.in]: futureActionItemTemplates.map(
              ({ title }) => title
            ),
          },
        },
        { transaction }
      );
    });
  },
};
