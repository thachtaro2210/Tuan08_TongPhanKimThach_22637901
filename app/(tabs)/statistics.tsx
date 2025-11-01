import React, { useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, Dimensions } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getAllExpenses } from '@/services/database';
import { useFocusEffect } from 'expo-router';

export default function StatisticsScreen() {
  const [chartData, setChartData] = useState<any>(null);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      loadStatistics();
    }, [])
  );

  const loadStatistics = async () => {
    try {
      setLoading(true);
      const expenses = await getAllExpenses();
      
      if (!expenses || expenses.length === 0) {
        setChartData(null);
        setSummary({ totalIncome: 0, totalExpense: 0, balance: 0 });
        return;
      }

      // Group by month
      const monthlyData: { [key: string]: { income: number; expense: number } } = {};
      let totalIncome = 0;
      let totalExpense = 0;

      expenses.forEach((expense: any) => {
        const date = new Date(expense.createdAt);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = { income: 0, expense: 0 };
        }

        const amount = expense.amount || 0;
        if (expense.type === 'Thu') {
          monthlyData[monthKey].income += amount;
          totalIncome += amount;
        } else {
          monthlyData[monthKey].expense += amount;
          totalExpense += amount;
        }
      });

      // Prepare chart data
      const sortedMonths = Object.keys(monthlyData).sort();
      const labels = sortedMonths.map(m => m.substring(5)); // Get month-year
      const incomeData = sortedMonths.map(m => monthlyData[m].income);
      const expenseData = sortedMonths.map(m => monthlyData[m].expense);

      setChartData({
        labels,
        datasets: [
          {
            label: 'Thu',
            data: incomeData,
            color: () => '#34C759',
            barPercentage: 0.5,
          },
          {
            label: 'Chi',
            data: expenseData,
            color: () => '#FF3B30',
            barPercentage: 0.5,
          },
        ],
      });

      setSummary({
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense,
      });
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const screenWidth = Dimensions.get('window').width;

  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>Statistics</ThemedText>
      </ThemedView>
      
      <ScrollView style={styles.content}>
        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <ThemedView style={[styles.summaryCard, styles.incomeCard]}>
            <ThemedText style={styles.summaryLabel}>Total Income</ThemedText>
            <ThemedText style={styles.summaryValue}>${summary.totalIncome.toFixed(2)}</ThemedText>
          </ThemedView>
          
          <ThemedView style={[styles.summaryCard, styles.expenseCard]}>
            <ThemedText style={styles.summaryLabel}>Total Expense</ThemedText>
            <ThemedText style={styles.summaryValue}>${summary.totalExpense.toFixed(2)}</ThemedText>
          </ThemedView>
          
          <ThemedView style={[styles.summaryCard, summary.balance >= 0 ? styles.balanceCardPositive : styles.balanceCardNegative]}>
            <ThemedText style={styles.summaryLabel}>Balance</ThemedText>
            <ThemedText style={styles.summaryValue}>${summary.balance.toFixed(2)}</ThemedText>
          </ThemedView>
        </View>

        {/* Chart */}
        {chartData ? (
          <ThemedView style={styles.chartContainer}>
            <ThemedText style={styles.chartTitle}>Monthly Statistics</ThemedText>
            <BarChart
              data={chartData}
              width={screenWidth - 32}
              height={300}
              yAxisLabel="$"
              yAxisSuffix=""
              chartConfig={{
                backgroundColor: '#ffffff',
                backgroundGradientFrom: '#ffffff',
                backgroundGradientTo: '#ffffff',
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                barPercentage: 0.7,
              }}
              style={styles.chart}
            />
          </ThemedView>
        ) : (
          <ThemedText style={styles.noDataText}>
            {loading ? 'Loading...' : 'No data available'}
          </ThemedText>
        )}
      </ScrollView>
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
  summaryContainer: {
    gap: 12,
    marginBottom: 24,
  },
  summaryCard: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  incomeCard: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#34C759',
  },
  expenseCard: {
    backgroundColor: '#FFEBEE',
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  balanceCardPositive: {
    backgroundColor: '#E3F2FD',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  balanceCardNegative: {
    backgroundColor: '#FFF3E0',
    borderWidth: 1,
    borderColor: '#FF9800',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  chartContainer: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  chart: {
    borderRadius: 8,
  },
  noDataText: {
    textAlign: 'center',
    fontSize: 16,
    marginTop: 32,
  },
});
