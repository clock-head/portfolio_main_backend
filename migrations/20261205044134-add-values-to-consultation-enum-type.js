'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    let operation = 'starting migration.';

    await queryInterface.sequelize.transaction(async (transaction) => {
      try {
        operation = 'creating replacement consultation resolution status enum';

        await queryInterface.sequelize.query(
          `
            CREATE TYPE "enum_consultations_resolution_status_replacement"
            AS ENUM (
              'pending',
              'confirmed',
              'superseded',
              'cancelled',
              'expired',
              'resolved',
              'open'
            );
          `,
          { transaction },
        );

        operation = 'dropping the consultation resolution status default';

        await queryInterface.sequelize.query(
          `
            ALTER TABLE "consultations"
            ALTER COLUMN "resolution_status" DROP DEFAULT;
          `,
          { transaction },
        );

        operation =
          'converting consultation resolution statuses to the replacement enum';

        await queryInterface.sequelize.query(
          `
            ALTER TABLE "consultations"
            ALTER COLUMN "resolution_status"
            TYPE "enum_consultations_resolution_status_replacement"
            USING (
              CASE
                WHEN "resolution_status"::text = 'resolved+' THEN 'resolved'
                ELSE "resolution_status"::text
              END
            )::"enum_consultations_resolution_status_replacement";
          `,
          { transaction },
        );

        operation = 'restoring the consultation resolution status default';

        await queryInterface.sequelize.query(
          `
            ALTER TABLE "consultations"
            ALTER COLUMN "resolution_status"
            SET DEFAULT 'pending'::"enum_consultations_resolution_status_replacement";
          `,
          { transaction },
        );

        operation = 'removing superseded consultation resolution enum types';

        await queryInterface.sequelize.query(
          `
            DROP TYPE IF EXISTS "enum_consultations_resolution_status";
            DROP TYPE IF EXISTS "enum_consultations_resolution_status_new";
          `,
          { transaction },
        );

        operation = 'renaming the replacement consultation resolution enum';

        await queryInterface.sequelize.query(
          `
            ALTER TYPE "enum_consultations_resolution_status_replacement"
            RENAME TO "enum_consultations_resolution_status";
          `,
          { transaction },
        );
      } catch (error) {
        console.error('error running: ', operation);
        throw error;
      }
    });
  },

  async down() {
    throw new Error(
      'Irreversible migration: restoring the previous enum would require choosing how to convert expired rows and whether to restore resolved+.',
    );
  },
};
