import { openDatabaseAsync } from './connection';

/**
 * Cria as tabelas iniciais caso ainda não existam.
 */
export const initDatabaseWithTables = async () => {
  const db = await openDatabaseAsync();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome VARCHAR(60) NOT NULL,
      email VARCHAR(100) NOT NULL UNIQUE,
      senha VARCHAR(100) NOT NULL,
      turma VARCHAR(20) NOT NULL,
      tipo_usuario VARCHAR(20) NOT NULL DEFAULT 'aluno',
      imageUrl TEXT NULL
    );
    CREATE TABLE IF NOT EXISTS schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      turma VARCHAR(20) NOT NULL,
      time VARCHAR(30) NOT NULL,
      monday VARCHAR(50),
      tuesday VARCHAR(50),
      wednesday VARCHAR(50),
      thursday VARCHAR(50),
      friday VARCHAR(50)
    );
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      turma VARCHAR(20) NOT NULL,
      title VARCHAR(100) NOT NULL,
      date VARCHAR(20) NOT NULL
    );
  `);
};
