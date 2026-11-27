import { openDatabaseAsync } from './connection';

const INITIAL_SCHEDULES = [
  // Turma A
  ['Turma A', '7:00 - 7:50', 'Ing', 'Hist', 'Mat', 'Geo', 'Edu'],
  ['Turma A', '7:50 - 8:40', 'Hist', 'Port', 'Mat', 'Cien', 'Mat'],
  ['Turma A', '8:40 - 9:30', 'Mat', 'Mat', 'Edu', 'Hist', 'Port'],
  ['Turma A', '9:30 - 9:50', 'Intervalo', 'Intervalo', 'Intervalo', 'Intervalo', 'Intervalo'],
  ['Turma A', '9:50 - 10:40', 'Port', 'Hist', 'Geo', 'Mat', 'Edu'],
  ['Turma A', '10:40 - 11:30', 'Cien', 'Ing', 'Hist', 'Port', 'Mat'],
  ['Turma A', '11:30 - 12:20', 'Edu', 'Geo', 'Mat', 'Hist', 'Port'],
  // Turma B
  ['Turma B', '7:00 - 7:50', 'Mat', 'Geo', 'Hist', 'Edu', 'Cien'],
  ['Turma B', '7:50 - 8:40', 'Física', 'Química', 'Mat', 'Port', 'Hist'],
  ['Turma B', '8:40 - 9:30', 'Ing', 'Mat', 'Geo', 'Hist', 'Edu'],
  ['Turma B', '9:30 - 9:50', 'Intervalo', 'Intervalo', 'Intervalo', 'Intervalo', 'Intervalo'],
  ['Turma B', '9:50 - 10:40', 'Mat', 'Hist', 'Port', 'Edu', 'Cien'],
  ['Turma B', '10:40 - 11:30', 'Edu', 'Mat', 'Física', 'Geo', 'Hist'],
  ['Turma B', '11:30 - 12:20', 'Hist', 'Física', 'Mat', 'Port', 'Edu'],
  // Turma C
  ['Turma C', '7:00 - 7:50', 'Geo', 'Cien', 'Mat', 'Hist', 'Edu'],
  ['Turma C', '7:50 - 8:40', 'Port', 'Mat', 'Física', 'Química', 'Geo'],
  ['Turma C', '8:40 - 9:30', 'Hist', 'Edu', 'Mat', 'Ing', 'Port'],
  ['Turma C', '9:30 - 9:50', 'Intervalo', 'Intervalo', 'Intervalo', 'Intervalo', 'Intervalo'],
  ['Turma C', '9:50 - 10:40', 'Edu', 'Mat', 'Geo', 'Hist', 'Cien'],
  ['Turma C', '10:40 - 11:30', 'Mat', 'Física', 'Edu', 'Port', 'Hist'],
  ['Turma C', '11:30 - 12:20', 'Física', 'Geo', 'Mat', 'Edu', 'Hist'],
];

const INITIAL_EVENTS = [
  ['Turma A', 'Feira de Ciências', '2026-10-10'],
  ['Turma A', 'Gincana Escolar', '2026-11-05'],
  ['Turma B', 'Festival de Artes', '2026-09-30'],
  ['Turma B', 'Passeio Escolar', '2026-12-02'],
  ['Turma C', 'Festival de Artes', '2026-09-30'],
  ['Turma C', 'Passeio Escolar', '2026-12-02'],
];

/**
 * Popula o banco com horários e eventos iniciais caso esteja vazio.
 */
export const populateInitialData = async () => {
  const db = await openDatabaseAsync();
  const scheduleCount = await db.getFirstAsync('SELECT COUNT(*) as total FROM schedules;');

  if (!scheduleCount || scheduleCount.total === 0) {
    for (const schedule of INITIAL_SCHEDULES) {
      await db.runAsync(
        'INSERT INTO schedules (turma, time, monday, tuesday, wednesday, thursday, friday) VALUES (?, ?, ?, ?, ?, ?, ?);',
        schedule
      );
    }
  }

  const eventCount = await db.getFirstAsync('SELECT COUNT(*) as total FROM events;');
  if (!eventCount || eventCount.total === 0) {
    for (const event of INITIAL_EVENTS) {
      await db.runAsync(
        'INSERT INTO events (turma, title, date) VALUES (?, ?, ?);',
        event
      );
    }
  }
};
