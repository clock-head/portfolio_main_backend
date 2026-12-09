'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting work sprint migration.';

    try {
      await queryInterface.sequelize.transaction(async (transaction) => {
        try {
          operation = 'creating function';

          await queryInterface.sequelize.query(
            `
              CREATE OR REPLACE FUNCTION set_default_work_sprint_title()
              RETURNS trigger
              LANGUAGE plpgsql
              AS $$
              BEGIN
                IF NEW.title IS NULL OR btrim(NEW.title) = '' THEN
                  NEW.title := NEW.sprint_date::text
                    || ' '
                    || to_char(NEW.sprint_start_time, 'HH24:MI')
                    || ' - '
                    || to_char(NEW.sprint_end_time, 'HH24:MI');
                END IF;
    
                RETURN NEW;
                END;
                $$`,
            { transaction },
          );

          operation = 'creating trigger';

          await queryInterface.sequelize.query(
            `DROP TRIGGER IF EXISTS work_sprints_default_title ON work_sprints;`,
            { transaction },
          );

          await queryInterface.sequelize.query(
            `
            CREATE TRIGGER work_sprints_default_title
            BEFORE INSERT ON work_sprints
            FOR EACH ROW
            EXECUTE FUNCTION set_default_work_sprint_title()
            `,
            { transaction },
          );
        } catch (error) {
          console.error('migration error at: ', operation);
          throw error;
        }
      });
    } catch (error) {
      console.error('migration error at: ', operation);
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    // Migration 02 owns the function and trigger. This reconciliation
    // migration only makes their definitions repeatable.
  },
};
