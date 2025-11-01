import React, { useRef, useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { updateExpense, getExpenseById } from '@/services/database';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function EditExpenseScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const titleRef = useRef<TextInput>(null);
  const amountRef = useRef<TextInput>(null);
  
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'Thu' | 'Chi'>('Chi');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    loadExpense();
  }, []);

  const loadExpense = async () => {
    try {
      if (!id) return;
      const expense: any = await getExpenseById(Number(id));
      if (expense) {
        setTitle(expense.title || '');
        setAmount((expense.amount || 0).toString());
        setType(expense.type || 'Chi');
      }
    } catch (error) {
      console.error('Error loading expense:', error);
      alert('Error loading expense');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim() || !amount.trim()) {
      alert('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      await updateExpense(Number(id), title, parseFloat(amount), type);
      
      alert('Expense updated successfully');
      router.back();
    } catch (error) {
      alert('Error updating expense');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <ThemedView style={styles.section}>
          <ThemedText style={styles.label}>Title (Tên khoản chi)</ThemedText>
          <TextInput
            ref={titleRef}
            style={styles.input}
            placeholder="Enter title"
            value={title}
            onChangeText={setTitle}
            editable={!loading}
          />
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.label}>Amount (Số tiền)</ThemedText>
          <TextInput
            ref={amountRef}
            style={styles.input}
            placeholder="Enter amount"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            editable={!loading}
          />
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.label}>Type (Loại)</ThemedText>
          <View style={styles.typeContainer}>
            <TouchableOpacity
              style={[styles.typeButton, type === 'Thu' && styles.typeButtonActive]}
              onPress={() => setType('Thu')}
              disabled={loading}>
              <ThemedText style={[styles.typeText, type === 'Thu' && styles.typeTextActive]}>
                Thu
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeButton, type === 'Chi' && styles.typeButtonActive]}
              onPress={() => setType('Chi')}
              disabled={loading}>
              <ThemedText style={[styles.typeText, type === 'Chi' && styles.typeTextActive]}>
                Chi
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>

        <TouchableOpacity
          style={[styles.saveButton, loading && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={loading}>
          <ThemedText style={styles.saveButtonText}>
            {loading ? 'Saving...' : 'Save'}
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  typeText: {
    fontSize: 16,
    fontWeight: '500',
  },
  typeTextActive: {
    color: '#fff',
  },
  saveButton: {
    backgroundColor: '#34C759',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
