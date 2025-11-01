import React, { useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useRouter } from 'expo-router';
import { initDatabase } from '@/services/database';

export default function HomeScreen() {
  const router = useRouter();

  useEffect(() => {
    // Initialize database on app start
    initDatabase();
  }, []);

  const handleAddExpense = () => {
    router.push('/add-expense');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>EXPENSE TRACKER</ThemedText>
      </ThemedView>
      <View style={styles.content}>
        <TouchableOpacity style={styles.addButton} onPress={handleAddExpense}>
          <ThemedText style={styles.addButtonText}>+ Add Expense</ThemedText>
        </TouchableOpacity>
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
  addButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
