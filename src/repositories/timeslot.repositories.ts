import { Transaction } from 'sequelize';
import { Timeslot } from '../models/timeslot.model';
import { TimeslotCreationAttributes } from '../types/Timeslot';

async function createNewTimeslot(
  timeslot: TimeslotCreationAttributes,
  transaction?: Transaction,
) {
  return Timeslot.create(timeslot, { transaction });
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

async function getBlockedTimeslotsForDate(date: string) {
  return Timeslot.findAll({
    where: {
      selectedDate: date,
      blocked: true,
    },
    order: [['startTime', 'ASC']],
  });
}

module.exports = {
  createNewTimeslot,
  findOrCreateTimeslot,
  getBlockedTimeslotsForDate,
};
