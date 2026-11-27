import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';
import { createWebDatabaseAdapter } from './webAdapter';

let dbInstance = null;

/**
 * Abre (ou reutiliza) a conexão com o banco SQLite (nativo) ou localStorage (web).
 */
export const openDatabaseAsync = async () => {
  if (!dbInstance) {
    if (Platform.OS === 'web') {
      dbInstance = createWebDatabaseAdapter();
    } else {
      dbInstance = await SQLite.openDatabaseAsync('mydatabase.db');
    }
  }
  return dbInstance;
};
