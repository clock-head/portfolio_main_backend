'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    let operation = 'starting migration';

    try {
      operation = 'creating new enum';

      await queryInterface.sequelize.query(
        `CREATE TYPE "enum_consultations_resolution_status_new" AS ENUM('pending', 'confirmed', 'superseded', 'cancelled', 'resolved', 'open');`,
        { transaction },
      );

      await queryInterface.sequelize.query(
        `
        ALTER TABLE "consultations"
        ALTER COLUMN "resolution_status" DROP DEFAULT,
        ALTER COLUMN "resolution_status" TYPE enum_consultations_resolution_status_new 
        USING "resolution_status"::text::enum_consultations_resolution_status_new,
        ALTER COLUMN "resolution_status" SET DEFAULT 'pending'::enum_consultations_resolution_status_new;
        `,
        { transaction },
      );

      operation = 'in users table change consultant_id column to admin_id';

      await queryInterface.removeConstraint(
        'users',
        'users_consultant_id_fkey',
        { transaction },
      );

      await queryInterface.removeColumn('users', 'consultant_id', {
        transaction,
      });

      await queryInterface.addColumn(
        'users',
        'admin_id',
        {
          type: Sequelize.INTEGER,
          allowNull: true,

          references: {
            model: 'users',
            key: 'user_id',
          },
          onDelete: 'SET NULL',
          onUpdate: 'CASCADE',
        },
        { transaction },
      );

      operation = 'alter "job_bookings" table set columns to NOT NULL';

      await queryInterface.sequelize.query(
        `ALTER TABLE "job_bookings" ALTER COLUMN "user_id" SET NOT NULL;`,
        { transaction },
      );

      await queryInterface.sequelize.query(
        `ALTER TABLE "job_bookings" ALTER COLUMN "revised" SET NOT NULL;`,
        { transaction },
      );

      await queryInterface.sequelize.query(
        `ALTER TABLE "job_bookings" ALTER COLUMN "status" SET NOT NULL;`,
        { transaction },
      );

      await queryInterface.sequelize.query(
        `ALTER TABLE "job_bookings" ALTER COLUMN "locked_in" SET NOT NULL;`,
        { transaction },
      );

      await queryInterface.sequelize.query(
        `ALTER TABLE "sessions" ALTER COLUMN "user_id" SET NOT NULL;`,
        { transaction },
      );

      operation = 'add title and description columns to work sprints table.';

      await queryInterface.sequelize.query(
        `
        ALTER TABLE "work_sprints"
          ADD COLUMN IF NOT EXISTS "title" VARCHAR(255),
          ADD COLUMN IF NOT EXISTS "description" TEXT;
        `,
        { transaction },
      );

      await queryInterface.sequelize.query(
        `UPDATE work_sprints
        SET title = sprint_date::text
          || ' '
          || to_char(sprint_start_time, 'HH24:MI')
          || ' - '
          || to_char(sprint_end_time, 'HH24:MI')
          WHERE title IS NULL`,
        { transaction },
      );

      await queryInterface.changeColumn(
        'work_sprints',
        'title',
        {
          type: Sequelize.STRING,
          allowNull: false,
        },
        { transaction },
      );

      operation =
        'create function and trigger for start_time and end_time defaults.';

      await queryInterface.sequelize.query(
        `CREATE OR REPLACE FUNCTION set_default_work_sprint_title()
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

      await queryInterface.sequelize.query(
        `DROP TRIGGER IF EXISTS work_sprints_default_title ON work_sprints`,
        { transaction },
      );

      await queryInterface.sequelize.query(
        `CREATE TRIGGER work_sprints_default_title
        BEFORE INSERT ON work_sprints
        FOR EACH ROW
        EXECUTE FUNCTION set_default_work_sprint_title()`,
        { transaction },
      );

      await transaction.commit();
    } catch (error) {
      console.error('Error occurred while running migration:', error);
      console.error('Operation during error:', operation);
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    let operation = 'starting reverse migration';

    try {
      operation = 'restoring consultation resolution enum';
      await queryInterface.sequelize.query(
        `
      ALTER TABLE "consultations" ALTER COLUMN "resolution_status" TYPE "enum_consultations_resolution_status" USING "resolution_status"::text::"enum_consultations_resolution_status";
    `,
        { transaction },
      );

      await queryInterface.sequelize.query(
        `
      DROP TYPE "enum_consultations_resolution_status_new";
    `,
        { transaction },
      );

      await queryInterface.addColumn(
        'users',
        'consultant_id',
        {
          type: Sequelize.INTEGER,
          allowNull: true,

          references: {
            model: 'users',
            key: 'user_id',
          },
          onDelete: 'SET NULL',
          onUpdate: 'CASCADE',
        },
        { transaction },
      );

      await queryInterface.addConstraint(
        'users',
        {
          fields: ['consultant_id'],
          type: 'FOREIGN KEY',
          name: 'users_consultant_id_fkey',
          references: {
            table: 'users',
            field: 'user_id',
          },
          onDelete: 'SET NULL',
          onUpdate: 'CASCADE',
        },
        { transaction },
      );

      await queryInterface.removeColumn('users', 'admin_id', { transaction });

      await queryInterface.removeColumn('work_sprints', 'title', {
        transaction,
      });
      await queryInterface.removeColumn('work_sprints', 'description', {
        transaction,
      });

      await queryInterface.sequelize.query(
        `DROP TRIGGER IF EXISTS work_sprints_default_title ON work_sprints`,
        { transaction },
      );

      await queryInterface.sequelize.query(
        `DROP FUNCTION IF EXISTS set_default_work_sprint_title()`,
        { transaction },
      );

      await transaction.commit();
    } catch (error) {
      console.error(
        'Error occurred while running down migration script:',
        error,
      );
      console.error('Operation during error:', operation);
      await transaction.rollback();
      throw error;
    }
  },
};
