import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { syncExpensesToApi, setApiBaseUrl } from '@/services/api';
import { useRouter } from 'expo-router';

export default function SyncScreen() {
  const router = useRouter();
  const [apiUrl, setApiUrl] = useState('https://mockapi.io/data');
  const [loading, setLoading] = useState(false);
  const [syncResult, setSyncResult] = useState<any>(null);

  const handleSync = async () => {
    if (!apiUrl.trim()) {
      Alert.alert('Error', 'Please enter API URL');
      return;
    }

    try {
      setLoading(true);
      setSyncResult(null);
      const result = await syncExpensesToApi(apiUrl);
      setSyncResult(result);
      setApiBaseUrl(apiUrl);
      
      if (result.success) {
        Alert.alert(
          'Sync Successful',
          `${result.message}\n\nSynced ${result.count || 0} expenses`,
          [
            {
              text: 'OK',
              onPress: () => router.back(),
            },
          ]
        );
      }
    } catch (error) {
      Alert.alert('Sync Error', `${error}`);
      setSyncResult({ success: false, error: `${error}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <ThemedView style={styles.section}>
          <ThemedText style={styles.label}>API URL</ThemedText>
          <ThemedText style={styles.description}>
            Enter your MockAPI endpoint URL (e.g., https://mockapi.io/data)
          </ThemedText>
          <TextInput
            style={styles.input}
            placeholder="https://mockapi.io/data"
            value={apiUrl}
            onChangeText={setApiUrl}
            editable={!loading}
            placeholderTextColor="#999"
          />
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.label}>Expected JSON Structure</ThemedText>
          <ThemedText style={styles.codeBlock}>
{`{
  "title": "string",
  "amount": "number",
  "type": "string (Thu/Chi)",
  "createdAt": "ISO date string",
  "isDeleted": "number (0/1)"
}`}
          </ThemedText>
        </ThemedView>

        <TouchableOpacity
          style={[styles.syncButton, loading && styles.syncButtonDisabled]}
          onPress={handleSync}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <ThemedText style={styles.syncButtonText}>Sync Data to API</ThemedText>
          )}
        </TouchableOpacity>

        {syncResult && (
          <ThemedView style={[styles.resultBox, !syncResult.success && styles.resultBoxError]}>
            <ThemedText style={styles.resultText}>
              {syncResult.success ? '✓ ' : '✗ '}
              {syncResult.message || syncResult.error}
            </ThemedText>
          </ThemedView>
        )}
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
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  codeBlock: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 12,
    fontFamily: 'Courier New',
    marginTop: 8,
  },
  syncButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  syncButtonDisabled: {
    backgroundColor: '#ccc',
  },
  syncButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  resultBox: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
  },
  resultBoxError: {
    backgroundColor: '#FFEBEE',
    borderColor: '#F44336',
  },
  resultText: {
    fontSize: 14,
    color: '#333',
  },
});
