import { openDatabaseAsync } from './connection';
import { normalizeEmail } from '../utils/validators';

export const registerUser = async (nome, email, senha, turma, tipoUsuario = 'aluno') => {
  const db = await openDatabaseAsync();
  const normalizedEmail = normalizeEmail(email);

  const existingUser = await db.getFirstAsync('SELECT id FROM users WHERE email = ?;', [
    normalizedEmail,
  ]);
  if (existingUser) {
    throw new Error('Email já cadastrado');
  }

  return db.runAsync(
    'INSERT INTO users (nome, email, senha, turma, tipo_usuario) VALUES (?, ?, ?, ?, ?);',
    [nome.trim(), normalizedEmail, senha, turma, tipoUsuario.toLowerCase()]
  );
};

export const loginUser = async (email, senha) => {
  const db = await openDatabaseAsync();
  const normalizedEmail = normalizeEmail(email);

  const result = await db.getFirstAsync(
    'SELECT * FROM users WHERE email = ? AND senha = ?;',
    [normalizedEmail, senha]
  );

  if (!result) {
    throw new Error('Credenciais inválidas');
  }
  return result;
};

export const getUserByEmail = async (email) => {
  const db = await openDatabaseAsync();
  return db.getFirstAsync('SELECT * FROM users WHERE email = ?;', [normalizeEmail(email)]);
};

export const updateUserImage = async (email, imageUrl) => {
  const db = await openDatabaseAsync();
  return db.runAsync('UPDATE users SET imageUrl = ? WHERE email = ?;', [
    imageUrl,
    normalizeEmail(email),
  ]);
};

export const updateUserDetails = async (id, nome, email) => {
  const db = await openDatabaseAsync();
  const normalizedEmail = normalizeEmail(email);

  const existingEmailUser = await db.getFirstAsync(
    'SELECT id FROM users WHERE email = ? AND id != ?;',
    [normalizedEmail, id]
  );

  if (existingEmailUser) {
    throw new Error('Email já cadastrado por outro usuário');
  }

  const result = await db.runAsync('UPDATE users SET nome = ?, email = ? WHERE id = ?;', [
    nome.trim(),
    normalizedEmail,
    id,
  ]);

  if (result.changes === 0) {
    throw new Error('Nenhuma linha foi atualizada. Verifique se o ID está correto.');
  }

  return result;
};

export const updatePassword = async (email, oldPassword, newPassword) => {
  const db = await openDatabaseAsync();
  const normalizedEmail = normalizeEmail(email);

  const user = await db.getFirstAsync('SELECT * FROM users WHERE email = ?;', [
    normalizedEmail,
  ]);

  if (!user || user.senha !== oldPassword) {
    throw new Error('Senha antiga incorreta');
  }

  return db.runAsync('UPDATE users SET senha = ? WHERE email = ?;', [
    newPassword,
    normalizedEmail,
  ]);
};
