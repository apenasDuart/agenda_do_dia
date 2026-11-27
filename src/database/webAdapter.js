const STORAGE_KEY = 'agenda_do_dia_web_db_v1';

const getInitialState = () => ({
  nextId: { users: 1, schedules: 1, events: 1 },
  users: [],
  schedules: [],
  events: [],
});

const readStore = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    return JSON.parse(raw);
  } catch {
    return getInitialState();
  }
};

const writeStore = (store) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
};

/**
 * Adaptador localStorage para ambiente Web (Desktop/Browser) com a mesma interface do expo-sqlite.
 */
export const createWebDatabaseAdapter = () => ({
  async execAsync() {
    const store = readStore();
    writeStore(store);
  },

  async getFirstAsync(sql, params = []) {
    const store = readStore();

    if (sql.includes('COUNT(*) as total FROM schedules')) {
      return { total: store.schedules.length };
    }
    if (sql.includes('COUNT(*) as total FROM events')) {
      return { total: store.events.length };
    }
    if (sql.includes('FROM users WHERE email = ? AND senha = ?')) {
      return (
        store.users.find((u) => u.email === params[0] && u.senha === params[1]) || null
      );
    }
    if (sql.includes('FROM users WHERE email = ? AND id != ?')) {
      return (
        store.users.find((u) => u.email === params[0] && u.id !== params[1]) || null
      );
    }
    if (sql.includes('FROM users WHERE email = ?')) {
      return store.users.find((u) => u.email === params[0]) || null;
    }

    return null;
  },

  async getAllAsync(sql, params = []) {
    const store = readStore();

    if (sql.includes('FROM schedules WHERE turma = ?')) {
      return store.schedules.filter((s) => s.turma === params[0]);
    }
    if (sql.includes('FROM events WHERE turma = ?')) {
      return store.events
        .filter((e) => e.turma === params[0])
        .sort((a, b) => String(a.date).localeCompare(String(b.date)));
    }

    return [];
  },

  async runAsync(sql, params = []) {
    const store = readStore();

    if (sql.startsWith('INSERT INTO users')) {
      const id = store.nextId.users++;
      store.users.push({
        id,
        nome: params[0],
        email: params[1],
        senha: params[2],
        turma: params[3],
        tipo_usuario: params[4],
        imageUrl: null,
      });
      writeStore(store);
      return { lastInsertRowId: id, changes: 1 };
    }

    if (sql.startsWith('UPDATE users SET imageUrl = ? WHERE email = ?')) {
      let changes = 0;
      store.users = store.users.map((u) => {
        if (u.email === params[1]) {
          changes += 1;
          return { ...u, imageUrl: params[0] };
        }
        return u;
      });
      writeStore(store);
      return { changes };
    }

    if (sql.startsWith('UPDATE users SET nome = ?, email = ? WHERE id = ?')) {
      let changes = 0;
      store.users = store.users.map((u) => {
        if (u.id === params[2]) {
          changes += 1;
          return { ...u, nome: params[0], email: params[1] };
        }
        return u;
      });
      writeStore(store);
      return { changes };
    }

    if (sql.startsWith('UPDATE users SET senha = ? WHERE email = ?')) {
      let changes = 0;
      store.users = store.users.map((u) => {
        if (u.email === params[1]) {
          changes += 1;
          return { ...u, senha: params[0] };
        }
        return u;
      });
      writeStore(store);
      return { changes };
    }

    if (sql.startsWith('INSERT INTO schedules')) {
      const id = store.nextId.schedules++;
      store.schedules.push({
        id,
        turma: params[0],
        time: params[1],
        monday: params[2],
        tuesday: params[3],
        wednesday: params[4],
        thursday: params[5],
        friday: params[6],
      });
      writeStore(store);
      return { lastInsertRowId: id, changes: 1 };
    }

    if (sql.startsWith('UPDATE schedules SET')) {
      let changes = 0;
      store.schedules = store.schedules.map((s) => {
        if (s.id === params[7]) {
          changes += 1;
          return {
            ...s,
            turma: params[0],
            time: params[1],
            monday: params[2],
            tuesday: params[3],
            wednesday: params[4],
            thursday: params[5],
            friday: params[6],
          };
        }
        return s;
      });
      writeStore(store);
      return { changes };
    }

    if (sql.startsWith('DELETE FROM schedules WHERE id = ?')) {
      const before = store.schedules.length;
      store.schedules = store.schedules.filter((s) => s.id !== params[0]);
      writeStore(store);
      return { changes: before - store.schedules.length };
    }

    if (sql.startsWith('INSERT INTO events')) {
      const id = store.nextId.events++;
      store.events.push({
        id,
        turma: params[0],
        title: params[1],
        date: params[2],
      });
      writeStore(store);
      return { lastInsertRowId: id, changes: 1 };
    }

    if (sql.startsWith('DELETE FROM events WHERE id = ?')) {
      const before = store.events.length;
      store.events = store.events.filter((e) => e.id !== params[0]);
      writeStore(store);
      return { changes: before - store.events.length };
    }

    return { changes: 0 };
  },
});
