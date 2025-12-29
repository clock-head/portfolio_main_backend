import request from 'supertest';
import { app } from '../src/server';
import { User } from '../src/models/user.model';
import { Consultation } from '../src/models/consultation.model';

describe('Consultation Routes', () => {
  let testToken: string;

  beforeEach(async () => {
    // Clear users and consultations before each test
    await Consultation.destroy({ where: {} });
    await User.destroy({ where: {} });

    //Create a test consultant

    const consultant = await User.create({
      email: 'admin@example.com',
      passwordHash: 'securepassword',
      firstName: 'Admin',
      lastName: 'User',
      isAdmin: true,
      emailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpiresAt: null,
      verificationAttempts: 0,
      compromised: false,
    });

    // Create a test user
    const user = await User.create({
      email: 'user@example.com',
      passwordHash: 'examplepassword',
      firstName: 'John',
      lastName: 'Doe',
      isAdmin: false,
      emailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpiresAt: null,
      verificationAttempts: 0,
      compromised: false,
    });

    // Create a test consultation
    const consultation = await Consultation.create({
      userId: user.user_id,
      consultantId: consultant.user_id,
      selectedDate: '2024-07-01',
      startTime: '10:00',
      endTime: '11:00',
      resolutionStatus: 'pending',
      isPaid: false,
      hasRescheduled: false,
      chargeAmount: 0,
      notes: '',
    });
  });

  it('gets consulations for an authenticated user', async () => {});
});
