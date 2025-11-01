import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async () => {
  try {
    db = await SQLite.openDatabaseAsync('expensetracker.db');
    
    // Create table if not exists
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        amount REAL NOT NULL,
        type TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        isDeleted INTEGER DEFAULT 0
      );
    `);
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

export const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
};

export const addExpense = async (title: string, amount: number, type: 'Thu' | 'Chi') => {
  try {
    const db = getDatabase();
    const result = await db.runAsync(
      'INSERT INTO expenses (title, amount, type, createdAt) VALUES (?, ?, ?, ?)',
      [title, amount, type, new Date().toISOString()]
    );
    return result;
  } catch (error) {
    console.error('Error adding expense:', error);
    throw error;
  }
};

export const getAllExpenses = async () => {
  try {
    const db = getDatabase();
    const result = await db.getAllAsync(
      'SELECT * FROM expenses WHERE isDeleted = 0 ORDER BY createdAt DESC'
    );
    return result;
  } catch (error) {
    console.error('Error fetching expenses:', error);
    throw error;
  }
};

export const updateExpense = async (id: number, title: string, amount: number, type: 'Thu' | 'Chi') => {
  try {
    const db = getDatabase();
    const result = await db.runAsync(
      'UPDATE expenses SET title = ?, amount = ?, type = ? WHERE id = ?',
      [title, amount, type, id]
    );
    return result;
  } catch (error) {
    console.error('Error updating expense:', error);
    throw error;
  }
};

export const getExpenseById = async (id: number) => {
  try {
    const db = getDatabase();
    const result = await db.getFirstAsync(
      'SELECT * FROM expenses WHERE id = ?',
      [id]
    );
    return result;
  } catch (error) {
    console.error('Error fetching expense:', error);
    throw error;
  }
};

export const deleteExpense = async (id: number) => {
  try {
    const db = getDatabase();
    const result = await db.runAsync(
      'UPDATE expenses SET isDeleted = 1 WHERE id = ?',
      [id]
    );
    return result;
  } catch (error) {
    console.error('Error deleting expense:', error);
    throw error;
  }
};

export const getDeletedExpenses = async () => {
  try {
    const db = getDatabase();
    const result = await db.getAllAsync(
      'SELECT * FROM expenses WHERE isDeleted = 1 ORDER BY createdAt DESC'
    );
    return result;
  } catch (error) {
    console.error('Error fetching deleted expenses:', error);
    throw error;
  }
};

export const restoreExpense = async (id: number) => {
  try {
    const db = getDatabase();
    const result = await db.runAsync(
      'UPDATE expenses SET isDeleted = 0 WHERE id = ?',
      [id]
    );
    return result;
  } catch (error) {
    console.error('Error restoring expense:', error);
    throw error;
  }
};
