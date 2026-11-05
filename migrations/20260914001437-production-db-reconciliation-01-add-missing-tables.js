'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let operation = 'starting migration';

    try {
      await queryInterface.sequelize.transaction(async (transaction) => {
        operation = 'creating timeslots table';
        await queryInterface.createTable(
          'timeslots',
          {
            timeslot_id: {
              type: Sequelize.INTEGER,
              autoIncrement: true,
              primaryKey: true,
            },
            selected_date: {
              type: Sequelize.DATE,
              allowNull: false,
            },
            start_time: {
              type: Sequelize.TIME,
              allowNull: false,
            },
            end_time: {
              type: Sequelize.TIME,
              allowNull: false,
            },
            blocked: {
              type: Sequelize.BOOLEAN,
              allowNull: false,
              defaultValue: false,
            },
          },
          { transaction },
        );

        operation = 'adding consultations.timeslot_id';

        await queryInterface.addColumn(
          'consultations',
          'timeslot_id',
          {
            type: Sequelize.INTEGER,
            allowNull: true,

            references: {
              model: 'timeslots',
              key: 'timeslot_id',
            },
          },
          { transaction },
        );

        operation = 'inserting into timeslots.';

        await queryInterface.sequelize.query(
          `
            INSERT INTO timeslots (selected_date, start_time, end_time)
            SELECT DISTINCT selected_date, start_time, end_time
            FROM consultations
            WHERE selected_date IS NOT NULL
            AND start_time IS NOT NULL
            AND end_time IS NOT NULL;
            `,
          { transaction },
        );

        operation = 'removing columns from consultations';

        await queryInterface.removeColumn('consultations', 'selected_date', {
          transaction,
        });
        await queryInterface.removeColumn('consultations', 'start_time', {
          transaction,
        });
        await queryInterface.removeColumn('consultations', 'end_time', {
          transaction,
        });
        await queryInterface.removeColumn('consultations', 'is_paid', {
          transaction,
        });
        await queryInterface.removeColumn('consultations', 'has_rescheduled', {
          transaction,
        });

        operation = 'removing consultant_id foreign key constraint';

        await queryInterface.removeConstraint(
          'consultations',
          'consultations_consultant_id_fkey',
          { transaction },
        );

        await queryInterface.removeColumn('consultations', 'consultant_id', {
          transaction,
        });

        operation = 'adding unique timeslots constraint';

        await queryInterface.addConstraint('timeslots', {
          fields: ['selected_date', 'start_time', 'end_time'],
          type: 'unique',
          name: 'unique_timeslot_times',
          transaction,
        });

        operation = 'adding consultations timeslot id index';

        await queryInterface.addIndex('consultations', ['timeslot_id'], {
          name: 'idx_consultations_timeslot_id',
          transaction,
        });

        operation = 'create action_items table';

        await queryInterface.createTable(
          'action_items',
          {
            action_item_id: {
              type: Sequelize.INTEGER,
              autoIncrement: true,
              primaryKey: true,
            },
            work_sprint_id: {
              type: Sequelize.INTEGER,
              allowNull: true,
              references: {
                model: 'work_sprints',
                key: 'work_sprint_id',
              },
              onDelete: 'SET NULL',
              onUpdate: 'CASCADE',
            },
            title: {
              type: Sequelize.STRING,
              allowNull: false,
            },
            description: {
              type: Sequelize.STRING,
              allowNull: false,
            },
            description: {
              type: Sequelize.TEXT,
              allowNull: false,
            },
            occurred_at: {
              type: Sequelize.DATE,
              allowNull: true,
            },
            completed_at: {
              type: Sequelize.DATE,
              allowNull: true,
            },
            due_at: {
              type: Sequelize.DATE,
              allowNull: true,
            },
            updated_at: {
              type: Sequelize.DATE,
              allowNull: true,
            },
            deleted_at: {
              type: Sequelize.DATE,
              allowNull: true,
            },
          },
          { transaction },
        );

        operation =
          'create action_items_etl watermark index and deleted_at watermark index';

        await queryInterface.addIndex(
          'action_items',
          ['updated_at', 'action_item_id'],
          {
            name: 'action_items_etl_watermark_idx',
            transaction,
          },
        );

        await queryInterface.addIndex('action_items', ['deleted_at'], {
          name: 'action_items_deleted_at_watermark_idx',
          transaction,
        });
      });
    } catch (error) {
      console.error('Error occurred while running migration:', error);
      console.error('Operation during error:', operation);
      throw error; // Rethrow the error to ensure the migration fails
    }
  },

  async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    let operation = 'starting down migration script';

    try {
      operation = 'removing timeslot_id column';

      await queryInterface.removeColumn('consultations', 'timeslot_id', {
        transaction,
      });

      operation = 'dropping timeslots table';

      await queryInterface.dropTable('timeslots', { transaction });

      operation =
        'adding selected_date, start_time and end_time columns to consultations table';

      await queryInterface.addColumn(
        'consultations',
        'selected_date',
        {
          type: Sequelize.DATE,
          allowNull: true,
        },
        { transaction },
      );

      await queryInterface.addColumn(
        'consultations',
        'start_time',
        {
          type: Sequelize.TIME,
          allowNull: true,
        },
        { transaction },
      );

      await queryInterface.addColumn(
        'consultations',
        'end_time',
        {
          type: Sequelize.TIME,
          allowNull: true,
        },
        { transaction },
      );

      await queryInterface.addColumn(
        'consultations',
        'is_paid',
        {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        { transaction },
      );

      await queryInterface.addColumn(
        'consultations',
        'has_rescheduled',
        {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        { transaction },
      );

      operation = 'removing unique timeslots constraint';

      await queryInterface.removeConstraint(
        'timeslots',
        'unique_timeslot_times',
        { transaction },
      );

      operation = 'removing consultations timeslot_id index';

      await queryInterface.removeIndex(
        'consultations',
        'idx_consultations_timeslot_id',
        { transaction },
      );

      operation = 'removing action_items table constraints and indexes';

      await queryInterface.removeConstraint(
        'action_items',
        'action_items_work_sprint_id_fkey',
        { transaction },
      );

      operation = 'dropping action_items table';

      await queryInterface.dropTable('action_items', { transaction });
    } catch (error) {
      console.error(
        'Error occurred while running down migration script:',
        error,
      );
      console.error('Operation during error:', operation);
      throw error; // Rethrow the error to ensure the migration fails
    }
  },
};
