'use strict';

const workSprints = [
  {
    title: 'Development seed: August 19 active sprint',
    description: 'All-day development sprint for testing the active work-sprint dashboard state.',
    sprint_date: '2026-08-19',
    sprint_start_time: '00:00:00',
    sprint_end_time: '23:59:59',
  },
  {
    title: 'Development seed: August 20 morning sprint',
    description: 'Morning sprint for testing upcoming work-sprint data.',
    sprint_date: '2026-08-20',
    sprint_start_time: '09:00:00',
    sprint_end_time: '12:00:00',
  },
  {
    title: 'Development seed: August 21 afternoon sprint',
    description: 'Afternoon sprint for dashboard and scheduling tests.',
    sprint_date: '2026-08-21',
    sprint_start_time: '13:00:00',
    sprint_end_time: '17:00:00',
  },
  {
    title: 'Development seed: August 24 planning sprint',
    description: null,
    sprint_date: '2026-08-24',
    sprint_start_time: '10:00:00',
    sprint_end_time: '11:30:00',
  },
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const timestamp = new Date();

    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.bulkInsert(
        'work_sprints',
        workSprints.map((workSprint) => ({
          ...workSprint,
          created_at: timestamp,
          updated_at: timestamp,
        })),
        { transaction }
      );
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete(
        'work_sprints',
        {
          title: {
            [Sequelize.Op.in]: workSprints.map(({ title }) => title),
          },
        },
        { transaction }
      );
    });
  },
};
