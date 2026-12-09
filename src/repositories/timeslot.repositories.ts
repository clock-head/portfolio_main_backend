import { Transaction } from 'sequelize';
import { Timeslot } from '../models/timeslot.model';
import { TimeslotCreationAttributes } from '../types/Timeslot';

async function createNewTimeslot(
  timeslot: TimeslotCreationAttributes,
  transaction?: Transaction,
) {
  return Timeslot.create(timeslot, { transaction });
}

async function findTimeslotById(timeslotId: number, transaction?: Transaction) {
  return Timeslot.findByPk(timeslotId, { transaction });
}

async function findBlockedTimeslotsByDate(
  date: string,
  transaction?: Transaction,
) {
  return await Timeslot.findAll({
    where: {
      selectedDate: date,
      blocked: true,
    },
    order: [['startTime', 'ASC']],
    transaction,
  });
}

async function findOrCreateTimeslot(
  timeslot: TimeslotCreationAttributes,
  transaction?: Transaction,
) {
  const [record] = await Timeslot.findOrCreate({
    where: {
      selectedDate: timeslot.selectedDate,
      startTime: timeslot.startTime,
      endTime: timeslot.endTime,
    },
    defaults: {
      ...timeslot,
      blocked: timeslot.blocked ?? false,
    },
    transaction,
  });

  return record;
}

module.exports = {
  createNewTimeslot,
  findOrCreateTimeslot,
  findBlockedTimeslotsByDate,
  findTimeslotById,
};
