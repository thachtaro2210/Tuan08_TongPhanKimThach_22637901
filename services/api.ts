import { getAllExpenses } from './database';

const API_BASE_URL = 'https://mockapi.io/data'; // Default, có thể thay đổi

export const setApiBaseUrl = (url: string) => {
  // Store API URL if needed
  localStorage?.setItem('apiBaseUrl', url);
};

export const getApiBaseUrl = () => {
  return localStorage?.getItem('apiBaseUrl') || API_BASE_URL;
};

export const syncExpensesToApi = async (apiUrl: string) => {
  try {
    // Get all expenses from local database
    const expenses = await getAllExpenses();
    
    if (!expenses || expenses.length === 0) {
      console.log('No expenses to sync');
      return { success: true, message: 'No expenses to sync' };
    }

    // First, delete all existing records from API
    console.log('Deleting existing records from API...');
    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
      });
      const existingData = await response.json();
      
      if (Array.isArray(existingData)) {
        for (const item of existingData) {
          await fetch(`${apiUrl}/${item.id}`, {
            method: 'DELETE',
          });
        }
      }
    } catch (error) {
      console.log('Could not delete existing records:', error);
    }

    // Then, upload all local expenses to API
    console.log('Uploading expenses to API...');
    const uploadResults = [];
    
    for (const expense of expenses) {
      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: (expense as any).title,
            amount: (expense as any).amount,
            type: (expense as any).type,
            createdAt: (expense as any).createdAt,
            isDeleted: (expense as any).isDeleted || 0,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        uploadResults.push(result);
      } catch (error) {
        console.error('Error uploading expense:', error);
      }
    }

    return {
      success: true,
      message: `Successfully synced ${uploadResults.length} expenses to API`,
      count: uploadResults.length,
    };
  } catch (error) {
    console.error('Error syncing expenses:', error);
    throw error;
  }
};
