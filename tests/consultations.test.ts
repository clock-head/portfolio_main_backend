import request from 'supertest';
import { app } from '../src/app';
import { User } from '../src/models/user.model';
import { Consultation } from '../src/models/consultation.model';
import { Timeslot } from '../src/models/timeslot.model';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';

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
      compromised: false,
    });

    const timeslot = await Timeslot.create({
      selectedDate: '2026-10-26',
      startTime: '10:00:00',
      endTime: '10:30:00',
    });

    // Create a test consultation
    const consultation = await Consultation.create({
      userId: user.user_id,
      timeslotId: timeslot.timeslot_id,
      resolutionStatus: 'pending',
      chargeAmount: 0,
      notes: '',
    });
  });

  it('gets consulations for an authenticated user', async () => {});
});
