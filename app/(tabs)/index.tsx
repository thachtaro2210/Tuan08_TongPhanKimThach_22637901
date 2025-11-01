import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, StyleSheet, SafeAreaView, FlatList, RefreshControl, Alert, TextInput } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useRouter, useFocusEffect } from 'expo-router';
import { initDatabase, getAllExpenses, deleteExpense } from '@/services/database';

export default function HomeScreen() {
  const router = useRouter();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'Thu' | 'Chi'>('all');

  useEffect(() => {
    // Initialize database on app start
    initDatabase();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadExpenses();
    }, [])
  );

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const data = await getAllExpenses();
      setExpenses(data || []);
      filterExpenses(data || [], searchQuery);
    } catch (error) {
      console.error('Error loading expenses:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterExpenses = (items: any[], query: string) => {
    if (!query.trim()) {
      applyTypeFilter(items);
    } else {
      const filtered = items.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.type.toLowerCase().includes(query.toLowerCase()) ||
          item.amount.toString().includes(query)
      );
      applyTypeFilter(filtered);
    }
  };

  const applyTypeFilter = (items: any[]) => {
    if (typeFilter === 'all') {
      setFilteredExpenses(items);
    } else {
      const filtered = items.filter((item) => item.type === typeFilter);
      setFilteredExpenses(filtered);
    }
  };

  const handleTypeFilter = (type: 'all' | 'Thu' | 'Chi') => {
    setTypeFilter(type);
    filterExpenses(expenses, searchQuery);
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    filterExpenses(expenses, text);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadExpenses();
  };

  const handleAddExpense = () => {
    router.push('/add-expense');
  };

  const handleEditExpense = (id: number) => {
    router.push({ pathname: '/edit-expense', params: { id } });
  };

  const handleDeleteExpense = (id: number, title: string) => {
    Alert.alert(
      'Delete Expense',
      `Are you sure you want to delete "${title}"?`,
      [
        {
          text: 'Cancel',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              await deleteExpense(id);
              loadExpenses();
              alert('Expense deleted successfully');
            } catch (error) {
              alert('Error deleting expense');
              console.error(error);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const renderExpenseItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.expenseItem}
      onPress={() => handleEditExpense(item.id)}
      onLongPress={() => handleDeleteExpense(item.id, item.title)}
      delayLongPress={500}>
      <View style={styles.itemContent}>
        <View style={styles.itemHeader}>
          <ThemedText style={styles.itemTitle}>{item.title}</ThemedText>
          <View style={[styles.typeBadge, item.type === 'Thu' ? styles.typeBadgeThu : styles.typeBadgeChi]}>
            <ThemedText style={styles.typeBadgeText}>{item.type}</ThemedText>
          </View>
        </View>
        <ThemedText style={styles.itemAmount}>${item.amount.toFixed(2)}</ThemedText>
        <ThemedText style={styles.itemDate}>
          {new Date(item.createdAt).toLocaleDateString()}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>EXPENSE TRACKER</ThemedText>
      </ThemedView>
      <View style={styles.content}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by title, type, or amount..."
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor="#999"
        />
        
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterButton, typeFilter === 'all' && styles.filterButtonActive]}
            onPress={() => handleTypeFilter('all')}>
            <ThemedText style={[styles.filterButtonText, typeFilter === 'all' && styles.filterButtonTextActive]}>
              Tất cả
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, typeFilter === 'Thu' && styles.filterButtonActive]}
            onPress={() => handleTypeFilter('Thu')}>
            <ThemedText style={[styles.filterButtonText, typeFilter === 'Thu' && styles.filterButtonTextActive]}>
              Thu
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, typeFilter === 'Chi' && styles.filterButtonActive]}
            onPress={() => handleTypeFilter('Chi')}>
            <ThemedText style={[styles.filterButtonText, typeFilter === 'Chi' && styles.filterButtonTextActive]}>
              Chi
            </ThemedText>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.addButton} onPress={handleAddExpense}>
          <ThemedText style={styles.addButtonText}>+ Add Expense</ThemedText>
        </TouchableOpacity>
        
        <FlatList
          data={filteredExpenses}
          renderItem={renderExpenseItem}
          keyExtractor={(item) => item.id.toString()}
          style={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <ThemedText style={styles.emptyText}>
              {loading ? 'Loading...' : 'No expenses yet. Tap "Add Expense" to get started!'}
            </ThemedText>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  list: {
    flex: 1,
  },
  expenseItem: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  itemContent: {
    gap: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  typeBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  typeBadgeThu: {
    backgroundColor: '#34C759',
  },
  typeBadgeChi: {
    backgroundColor: '#FF3B30',
  },
  typeBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  itemAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  itemDate: {
    fontSize: 12,
    color: '#999',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 32,
    fontSize: 16,
  },
});
