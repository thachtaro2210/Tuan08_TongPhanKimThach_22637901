import { getAllExpenses } from './database';

let API_BASE_URL = 'https://67c83bfc0acf98d0708588e.mockapi.io/expenses';

export const setApiBaseUrl = (url: string) => {
  API_BASE_URL = url;
  console.log('API URL updated to:', url);
};

export const getApiBaseUrl = () => {
  return API_BASE_URL;
};

export const syncExpensesToApi = async (apiUrl: string) => {
  try {
    // Get all expenses from local database
    const expenses = await getAllExpenses();
    
    if (!expenses || expenses.length === 0) {
      console.log('No expenses to sync');
      return { success: true, message: 'No expenses to sync', count: 0 };
    }

    console.log(`Syncing ${expenses.length} expenses to ${apiUrl}`);

    // First, get all existing records from API to delete them
    console.log('Fetching existing records from API...');
    try {
      const getResponse = await fetch(apiUrl);
      if (getResponse.ok) {
        const existingData = await getResponse.json();
        
        if (Array.isArray(existingData) && existingData.length > 0) {
          console.log(`Deleting ${existingData.length} existing records...`);
          for (const item of existingData) {
            try {
              await fetch(`${apiUrl}/${item.id}`, {
                method: 'DELETE',
              });
            } catch (error) {
              console.log(`Could not delete record ${item.id}:`, error);
            }
          }
        }
      }
    } catch (error) {
      console.log('Could not fetch/delete existing records:', error);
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
        console.log(`Uploaded expense: ${(expense as any).title}`);
      } catch (error) {
        console.error('Error uploading expense:', error);
      }
    }

    // Update the base URL with the one user provided
    API_BASE_URL = apiUrl;

    return {
      success: true,
      message: `Successfully synced ${uploadResults.length}/${expenses.length} expenses to API`,
      count: uploadResults.length,
    };
  } catch (error) {
    console.error('Error syncing expenses:', error);
    throw error;
  }
};
