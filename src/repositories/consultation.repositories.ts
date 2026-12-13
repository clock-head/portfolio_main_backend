import { CreationAttributes, Transaction } from 'sequelize';
const { Op } = require('sequelize');
import { Consultation, sequelize, Timeslot } from '../models';
import { TimeslotCreationAttributes } from '../types/Timeslot';
const { findOrCreateTimeslot } = require('./timeslot.repositories');

type ResolutionStatus = Consultation['resolutionStatus'];

const timeslotInclude = {
  model: Timeslot,
  as: 'timeslot',
};

// Get recent consultations for a user

async function getConsultationByPk(consultationId: number) {
  return Consultation.findByPk(consultationId, {
    include: [timeslotInclude],
  });
}

// used for consultation check.
async function getRecentConsultations(userId: number, limit = 2) {
  const oneMonthAgo = new Date();
  oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);

  return Consultation.findAll({
    where: {
      userId: userId,
      createdAt: {
        [Op.gte]: oneMonthAgo,
      },
    },
    order: [['createdAt', 'DESC']],
    limit,
  });
}

// 💡 Get active consultation (pending or confirmed)
async function getActiveConsultation(userId: number) {
  return Consultation.findOne({
    where: {
      userId,
      resolutionStatus: { [Op.in]: ['pending', 'confirmed'] },
    },
    include: [timeslotInclude],
  });
}

async function getActiveConsultations() {
  return Consultation.findAll({
    where: {
      resolutionStatus: { [Op.in]: ['pending', 'confirmed'] },
    },
    include: [timeslotInclude],
    order: [
      [{ model: Timeslot, as: 'timeslot' }, 'selectedDate', 'ASC'],
      [{ model: Timeslot, as: 'timeslot' }, 'startTime', 'ASC'],
    ],
  });
}

async function getAttendedConsultations(
  userId: number,
  timeFrameInDays: number,
  limit = 2,
) {
  const xDaysAgo = new Date();
  xDaysAgo.setDate(xDaysAgo.getDate() - timeFrameInDays);

  return require('../models/consultation.model').Consultation.findAll({
    where: {
      userId,
      resolutionStatus: { [Op.in]: ['open', 'resolved'] },
      createdAt: {
        [Op.gte]: xDaysAgo,
      },
    },
    order: [['createdAt', 'DESC']],
    limit,
  });
}

async function getUserConsultations(userId: number) {
  return Consultation.findAll({
    where: {
      userId,
      resolutionStatus: {
        [Op.in]: ['pending', 'confirmed', 'cancelled', 'open', 'resolved'],
      },
    },
    include: [timeslotInclude],
  });
}

//  Create a new consultation
async function createNewConsultation(
  consultationData: Omit<CreationAttributes<Consultation>, 'timeslotId'>,
  timeslotData: TimeslotCreationAttributes,
  expiredConsultation?: Pick<
    Consultation,
    'consultation_id' | 'timeslotId' | 'resolutionStatus'
  >,
) {
  return sequelize.transaction(async (transaction) => {
    if (expiredConsultation) {
      const [updated] = await Consultation.update(
        { resolutionStatus: 'expired' },
        {
          where: {
            consultation_id: expiredConsultation.consultation_id,
            userId: consultationData.userId,
            timeslotId: expiredConsultation.timeslotId,
            resolutionStatus: expiredConsultation.resolutionStatus,
          },
          transaction,
        },
      );

      if (updated === 0) return null;
    }

    const timeslot = await findOrCreateTimeslot(timeslotData, transaction);

    if (timeslot.blocked) {
      throw new Error('The selected timeslot is no longer available.');
    }

    return Consultation.create(
      {
        ...consultationData,
        timeslotId: timeslot.timeslot_id,
      },
      { transaction },
    );
  });
}

async function synchronizeTimeslotBlockedState(
  timeslotId: number,
  transaction: Transaction,
) {
  const confirmedConsultationCount = await Consultation.count({
    where: {
      timeslotId,
      resolutionStatus: 'confirmed',
    },
    transaction,
  });

  await Timeslot.update(
    { blocked: confirmedConsultationCount > 0 },
    {
      where: { timeslot_id: timeslotId },
      transaction,
    },
  );
}

async function updateConsultationStatus(
  consultationId: number,
  status: ResolutionStatus,
) {
  return sequelize.transaction(async (transaction) => {
    const consultation = await Consultation.findByPk(consultationId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!consultation) {
      return null;
    }

    consultation.resolutionStatus = status;
    await consultation.save({ transaction });
    await synchronizeTimeslotBlockedState(consultation.timeslotId, transaction);

    return consultation;
  });
}

async function rescheduleConsultation(
  consultation: import('../models/consultation.model').Consultation,
  newDate: string,
  newStartTime: string,
  newEndTime: string,
) {
  const timePattern = /^(?:[01]\d|2[0-3]):(?:00|30)(?::00)?$/;

  if (!timePattern.test(newStartTime) || !timePattern.test(newEndTime)) {
    throw new Error('Timeslots must begin and end on a half-hour boundary.');
  }

  const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  if (toMinutes(newEndTime) - toMinutes(newStartTime) !== 30) {
    throw new Error('Timeslots must be exactly thirty minutes long.');
  }

  const timeslot = {
    selectedDate: newDate,
    startTime: newStartTime,
    endTime: newEndTime,
    blocked: consultation.resolutionStatus === 'confirmed',
  };

  return sequelize.transaction(async (transaction) => {
    const previousTimeslotId = consultation.timeslotId;
    const nextTimeslot = await findOrCreateTimeslot(timeslot, transaction);

    if (
      nextTimeslot.blocked &&
      nextTimeslot.timeslot_id !== previousTimeslotId
    ) {
      throw new Error('The selected timeslot is no longer available.');
    }

    consultation.timeslotId = nextTimeslot.timeslot_id;
    // consultation.hasRescheduled = true;
    await consultation.save({ transaction });

    await synchronizeTimeslotBlockedState(previousTimeslotId, transaction);
    await synchronizeTimeslotBlockedState(
      nextTimeslot.timeslot_id,
      transaction,
    );

    return consultation;
  });
}

module.exports = {
  getConsultationByPk,
  getRecentConsultations,
  getActiveConsultation,
  getActiveConsultations,
  getAttendedConsultations,
  getUserConsultations,
  rescheduleConsultation,
  createNewConsultation,
  updateConsultationStatus,
};
