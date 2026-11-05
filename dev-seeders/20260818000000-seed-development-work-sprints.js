'use strict';

const workSprints = [
  {
    sprint_date: '2026-08-18',
    sprint_start_time: '08:00:00',
    sprint_end_time: '10:00:00',
  },
  {
    sprint_date: '2026-08-18',
    sprint_start_time: '18:00:00',
    sprint_end_time: '23:00:00',
  },
  {
    sprint_date: '2026-08-19',
    sprint_start_time: '09:00:00',
    sprint_end_time: '12:00:00',
  },
  {
    sprint_date: '2026-08-20',
    sprint_start_time: '13:00:00',
    sprint_end_time: '17:00:00',
  },
  {
    sprint_date: '2026-08-21',
    sprint_start_time: '10:00:00',
    sprint_end_time: '16:00:00',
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
          [Sequelize.Op.or]: workSprints,
        },
        { transaction }
      );
    });
  },
};
