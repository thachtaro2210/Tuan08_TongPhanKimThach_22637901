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
        createdAt TEXT NOT NULL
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
      'SELECT * FROM expenses ORDER BY createdAt DESC'
    );
    return result;
  } catch (error) {
    console.error('Error fetching expenses:', error);
    throw error;
  }
};
