'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('users', [
      {
        user_id: 11,
        first_name: 'James',
        last_name: 'Soechiarto',
        email: 'operator@clockhead.dev',
        password_hash:
          '$2b$10$7FZgyQ0/aoFtkOY8Q1Vgse7KyxDO/glDJAtvH2kinRZ.zCM89gtHa',
        is_admin: true,
        created_at: new Date(),
        updated_at: new Date(),
        email_verified: true,
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', [
      {
        user_id: 11,
        first_name: 'James',
        last_name: 'Soechiarto',
        email: 'operator@clockhead.dev',
        password_hash:
          '$2b$10$7FZgyQ0/aoFtkOY8Q1Vgse7KyxDO/glDJAtvH2kinRZ.zCM89gtHa',
        is_admin: true,
        created_at: new Date(),
        updated_at: new Date(),
        email_verified: true,
      },
    ]);
  },
};
