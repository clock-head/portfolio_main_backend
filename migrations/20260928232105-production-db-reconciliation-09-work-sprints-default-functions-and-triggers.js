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
              CREATE FUNCTION set_default_work_sprint_title()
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
    let operation = 'starting reverse migration.';

    try {
      await queryInterface.sequelize.transaction(async (transaction) => {
        operation = 'drop trigger.';
        await queryInterface.sequelize.query(
          `DROP TRIGGER IF EXISTS work_sprints_default_title ON work_sprints;`,
        );

        operation = 'drop function';
        await queryInterface.sequelize.query(`
          DROP FUNCTION IF EXISTS set_default_work_sprint_title();
          `);
      });
    } catch (error) {
      console.error('error migrating at: ', operation);
      throw error;
    }
  },
};
