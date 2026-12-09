import { QueryTypes, type Transaction } from 'sequelize';
import { sequelize } from '../../src/models';
import { setTimeout as delay } from 'node:timers/promises';

export const waitForBlocker = async (
  blockedPid: number,
  expectedBlockerPid: number,
  timeoutMs: number,
): Promise<number[]> => {
  if (!blockedPid || !expectedBlockerPid) {
    throw new Error('process IDs not available.');
  }

  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    const [row] = await sequelize.query<{ blockers: number[] }>(
      'SELECT pg_blocking_pids($1::integer) AS blockers',
      {
        bind: [blockedPid],
        type: QueryTypes.SELECT,
        transaction: null,
      },
    );

    console.log('[observer result]', {
      blockedPid,
      expectedBlockerPid,
      blockers: row?.blockers,
    });

    if (row.blockers.includes(expectedBlockerPid)) {
      return row.blockers;
    }

    await delay(25);
  }

  throw new Error(
    `PostgreSQL did not show PID ${blockedPid} blocked by PID` +
      `${expectedBlockerPid} within ${timeoutMs} ms`,
  );
};

export const getBackendPid = async (
  transaction: Transaction | undefined | null,
): Promise<number> => {
  if (!transaction) {
    throw new Error('Expected the timeslot lookup to use a transaction.');
  }

  const [row] = await sequelize.query<{ pid: number }>(
    'SELECT pg_backend_pid() AS pid',
    { type: QueryTypes.SELECT, transaction },
  );

  return row.pid;
};
