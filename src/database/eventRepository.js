import { openDatabaseAsync } from './connection';

export const getEventsByTurma = async (turma) => {
  const db = await openDatabaseAsync();
  return db.getAllAsync('SELECT * FROM events WHERE turma = ? ORDER BY date ASC;', [turma]);
};

export const addEvent = async (turma, title, date) => {
  const db = await openDatabaseAsync();
  return db.runAsync('INSERT INTO events (turma, title, date) VALUES (?, ?, ?);', [
    turma,
    title.trim(),
    date.trim(),
  ]);
};

export const deleteEvent = async (id) => {
  const db = await openDatabaseAsync();
  return db.runAsync('DELETE FROM events WHERE id = ?;', [id]);
};
