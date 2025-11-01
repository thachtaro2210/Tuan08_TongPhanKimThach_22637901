import React, { useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, TextInput, FlatList, TouchableOpacity, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getDeletedExpenses, restoreExpense } from '@/services/database';
import { useFocusEffect } from 'expo-router';

export default function TrashScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [deletedExpenses, setDeletedExpenses] = useState<any[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      loadDeletedExpenses();
    }, [])
  );

  const loadDeletedExpenses = async () => {
    try {
      setLoading(true);
      const data = await getDeletedExpenses();
      setDeletedExpenses(data || []);
      filterExpenses(data || [], searchQuery);
    } catch (error) {
      console.error('Error loading deleted expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterExpenses = (items: any[], query: string) => {
    if (!query.trim()) {
      setFilteredExpenses(items);
    } else {
      const filtered = items.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.type.toLowerCase().includes(query.toLowerCase()) ||
          item.amount.toString().includes(query)
      );
      setFilteredExpenses(filtered);
    }
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    filterExpenses(deletedExpenses, text);
  };

  const handleRestoreExpense = (id: number, title: string) => {
    Alert.alert(
      'Restore Expense',
      `Do you want to restore "${title}"?`,
      [
        {
          text: 'Cancel',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Restore',
          onPress: async () => {
            try {
              await restoreExpense(id);
              loadDeletedExpenses();
              alert('Expense restored successfully');
            } catch (error) {
              alert('Error restoring expense');
              console.error(error);
            }
          },
          style: 'default',
        },
      ]
    );
  };

  const renderDeletedItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.expenseItem}
      onLongPress={() => handleRestoreExpense(item.id, item.title)}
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
        <ThemedText type="title" style={styles.title}>Trash</ThemedText>
      </ThemedView>
      <View style={styles.content}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search deleted items..."
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor="#999"
        />
        <FlatList
          data={filteredExpenses}
          renderItem={renderDeletedItem}
          keyExtractor={(item) => item.id.toString()}
          style={styles.list}
          ListEmptyComponent={
            <ThemedText style={styles.emptyText}>
              {loading ? 'Loading...' : 'Trash is empty'}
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
  list: {
    flex: 1,
  },
  expenseItem: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    opacity: 0.7,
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
    fontSize: 16,
    marginTop: 32,
  },
});
