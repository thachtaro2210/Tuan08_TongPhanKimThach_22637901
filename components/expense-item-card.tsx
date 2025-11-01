import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ExpenseItem } from '@/types/expense';

interface ExpenseItemCardProps {
  item: ExpenseItem;
}

export function ExpenseItemCard({ item }: ExpenseItemCardProps) {
  const formattedDate = new Date(item.createdAt).toLocaleDateString('vi-VN');
  const isIncome = item.type === 'Thu';
  const amountColor = isIncome ? '#4CAF50' : '#F44336';

  return (
    <View style={styles.container}>
      <View style={styles.leftContent}>
        <Text style={styles.title}>{item.title}</Text>
        <View style={styles.footerRow}>
          <Text style={styles.date}>{formattedDate}</Text>
          <Text style={[styles.type, { color: isIncome ? '#4CAF50' : '#F44336' }]}>
            {item.type}
          </Text>
        </View>
      </View>
      <Text style={[styles.amount, { color: amountColor }]}>
        {isIncome ? '+' : '-'}{item.amount.toLocaleString('vi-VN')}đ
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  leftContent: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
  type: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 16,
  },
});
