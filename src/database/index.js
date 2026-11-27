import { initDatabaseWithTables } from './schema';
import { populateInitialData } from './seed';

let initialized = false;

/**
 * Inicializa tabelas e popula dados iniciais apenas uma vez por execução.
 */
export const initializeDatabase = async () => {
  if (initialized) return;
  await initDatabaseWithTables();
  await populateInitialData();
  initialized = true;
};

export { openDatabaseAsync } from './connection';
export { initDatabaseWithTables } from './schema';
export { populateInitialData } from './seed';
export * from './userRepository';
export * from './scheduleRepository';
export * from './eventRepository';
