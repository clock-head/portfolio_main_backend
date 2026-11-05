import { CreationAttributes } from 'sequelize';
import { Op } from 'sequelize';
import { WorkSprint } from '../models/worksprint.model';

// const { WorkSprint } = require('../models');
const {
  WorkSprintPayload,
  WorkSprintCreationAttributes,
} = require('../types/WorkSprint');

async function getWorksprintsForDate(date: string) {
  return WorkSprint.findAll({
    where: { sprintDate: date },
  });
}

async function getActiveWorksprintForDateTime(date: string, time: string) {
  return WorkSprint.findOne({
    where: {
      sprintDate: date,
      sprintStartTime: { [Op.lte]: time },
      sprintEndTime: { [Op.gt]: time },
    },
    order: [['sprintStartTime', 'DESC']],
  });
}

async function createNewWorksprint(
  worksprintData: CreationAttributes<
    import('../models/worksprint.model').WorkSprint
  >,
) {
  return WorkSprint.create(worksprintData);
}

module.exports = {
  getWorksprintsForDate,
  getActiveWorksprintForDateTime,
  createNewWorksprint,
};
