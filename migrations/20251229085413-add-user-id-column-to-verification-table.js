'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    queryInterface.addColumn('verification_attempts', 'user_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'user_id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    queryInterface.addConstraint('verification_attempts', {
      fields: ['user_id', 'scope'],
      type: 'unique',
      name: 'unique_user_scope_constraint',
    });
  },

  async down(queryInterface, Sequelize) {
    queryInterface.removeColumn('verification_attempts', 'user_id');
    queryInterface.removeConstraint(
      'verification_attempts',
      'unique_user_scope_constraint'
    );
  },
};
