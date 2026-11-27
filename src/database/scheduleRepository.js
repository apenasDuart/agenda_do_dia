import { openDatabaseAsync } from './connection';

/**
 * Converte a hora inicial de uma faixa de horário (ex: "7:50 - 8:40") em minutos para ordenação precisa.
 */
const parseStartMinutes = (timeRange) => {
  if (!timeRange) return Number.MAX_SAFE_INTEGER;
  const match = String(timeRange).match(/^(\d{1,2}):(\d{2})/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
};

export const getScheduleByTurma = async (turma) => {
  const db = await openDatabaseAsync();
  const rows = await db.getAllAsync('SELECT * FROM schedules WHERE turma = ?;', [turma]);
  return rows.sort((a, b) => parseStartMinutes(a.time) - parseStartMinutes(b.time));
};

export const addSchedule = async (
  turma,
  time,
  monday,
  tuesday,
  wednesday,
  thursday,
  friday
) => {
  const db = await openDatabaseAsync();
  return db.runAsync(
    'INSERT INTO schedules (turma, time, monday, tuesday, wednesday, thursday, friday) VALUES (?, ?, ?, ?, ?, ?, ?);',
    [turma, time.trim(), monday.trim(), tuesday.trim(), wednesday.trim(), thursday.trim(), friday.trim()]
  );
};

export const updateSchedule = async (
  id,
  turma,
  time,
  monday,
  tuesday,
  wednesday,
  thursday,
  friday
) => {
  const db = await openDatabaseAsync();
  return db.runAsync(
    'UPDATE schedules SET turma = ?, time = ?, monday = ?, tuesday = ?, wednesday = ?, thursday = ?, friday = ? WHERE id = ?;',
    [turma, time.trim(), monday.trim(), tuesday.trim(), wednesday.trim(), thursday.trim(), friday.trim(), id]
  );
};

export const deleteSchedule = async (id) => {
  const db = await openDatabaseAsync();
  return db.runAsync('DELETE FROM schedules WHERE id = ?;', [id]);
};
