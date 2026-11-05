'use strict';

const timeSlots = [
  {
    selected_date: '2026-08-19',
    start_time: '13:00:00',
    end_time: '13:30:00',
    blocked: false,
  },
  {
    selected_date: '2026-08-20',
    start_time: '10:00:00',
    end_time: '10:30:00',
    blocked: false,
  },
  {
    selected_date: '2026-08-14',
    start_time: '11:00:00',
    end_time: '11:30:00',
    blocked: false,
  },
  {
    selected_date: '2026-08-13',
    start_time: '14:00:00',
    end_time: '14:30:00',
    blocked: false,
  },
  {
    selected_date: '2026-08-12',
    start_time: '15:00:00',
    end_time: '15:30:00',
    blocked: false,
  },
  {
    selected_date: '2026-08-19',
    start_time: '13:00:00',
    end_time: '13:30:00',
    blocked: false,
  },
  {
    selected_date: '2026-08-20',
    start_time: '10:00:00',
    end_time: '10:30:00',
    blocked: false,
  },
  {
    selected_date: '2026-08-14',
    start_time: '11:00:00',
    end_time: '11:30:00',
    blocked: false,
  },
  {
    selected_date: '2026-08-13',
    start_time: '14:00:00',
    end_time: '14:30:00',
    blocked: false,
  },
  {
    selected_date: '2026-08-12',
    start_time: '15:00:00',
    end_time: '15:30:00',
    blocked: false,
  },
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const timestamp = new Date();

    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.bulkInsert(
        'timeslots',
        timeSlots.map((timeSlot) => ({
          ...timeSlot,
          created_at: timestamp,
          updated_at: timestamp,
        })),
        { transaction },
      );
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async () => {
      await queryInterface.bulkDelete(
        'timeslots',
        {
          title: {
            [Sequelize.Op.in]: timeSlots.map(
              ({ selected_date }) => selected_date,
            ),
          },
        },
        { transaction },
      );
    });
  },
};
