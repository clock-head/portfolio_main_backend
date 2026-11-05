'use strict';

const consultationTemplates = [
  {
    selected_date: '2026-08-19',
    start_time: '13:00:00',
    end_time: '13:30:00',
    resolution_status: 'pending',
    has_rescheduled: false,
    is_paid: false,
    charge_amount: 5000,
    notes: 'Development seed: pending consultation',
  },
  {
    selected_date: '2026-08-20',
    start_time: '10:00:00',
    end_time: '10:30:00',
    resolution_status: 'confirmed',
    has_rescheduled: false,
    is_paid: true,
    charge_amount: 5000,
    notes: 'Development seed: confirmed consultation',
  },
  {
    selected_date: '2026-08-14',
    start_time: '11:00:00',
    end_time: '11:30:00',
    resolution_status: 'cancelled',
    has_rescheduled: false,
    is_paid: false,
    charge_amount: 5000,
    notes: 'Development seed: cancelled consultation',
  },
  {
    selected_date: '2026-08-13',
    start_time: '14:00:00',
    end_time: '14:30:00',
    resolution_status: 'resolved',
    has_rescheduled: true,
    is_paid: true,
    charge_amount: 5000,
    notes: 'Development seed: resolved consultation',
  },
  {
    selected_date: '2026-08-12',
    start_time: '15:00:00',
    end_time: '15:30:00',
    resolution_status: 'open',
    has_rescheduled: false,
    is_paid: true,
    charge_amount: 5000,
    notes: 'Development seed: open consultation',
  },
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      const users = await queryInterface.sequelize.query(
        'SELECT user_id FROM users ORDER BY user_id ASC',
        {
          type: Sequelize.QueryTypes.SELECT,
          transaction,
        }
      );

      if (users.length === 0) {
        throw new Error(
          'Cannot seed consultations: at least one development user is required.'
        );
      }

      const timestamp = new Date();
      const consultations = consultationTemplates.map((template, index) => ({
        ...template,
        user_id: users[index % users.length].user_id,
        created_at: timestamp,
        updated_at: timestamp,
      }));

      await queryInterface.bulkInsert('consultations', consultations, {
        transaction,
      });
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete(
        'consultations',
        {
          [Sequelize.Op.or]: consultationTemplates.map((template) => ({
            selected_date: template.selected_date,
            start_time: template.start_time,
            end_time: template.end_time,
            resolution_status: template.resolution_status,
          })),
        },
        { transaction }
      );
    });
  },
};
