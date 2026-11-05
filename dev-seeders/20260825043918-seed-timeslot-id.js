'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
        WITH numbered_main AS (
          SELECT consultation_id, ROW_NUMBER() OVER (ORDER BY consultation_id) as rn FROM "consultations"
        ),
        numbered_target AS (
          SELECT id, ROW_NUMBER() OVER (ORDER BY id) as rn FROM "timeslots"
        )
        UPDATE "consultations"
        SET "timeslot_id" = numbered_target.id
        FROM numbered_main
        JOIN numbered_target ON numbered_main.rn = numbered_target.rn
        WHERE "consultations".consultation_id = numbered_main.consultation_id;
      `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
        UPDATE consultations
        SET "timeslot_id" = null;
      `);
  },
};
