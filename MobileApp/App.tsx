/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useState, useMemo } from 'react';
import {
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  Keyboard,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

interface Reading {
  id: string;
  value: number;
  timestamp: Date;
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor="#FFFFFF"
      />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const insets = useSafeAreaInsets();
  const [readings, setReadings] = useState<Reading[]>([]);
  const [inputValue, setInputValue] = useState('');

  // Reactive summary calculations
  const summary = useMemo(() => {
    const total = readings.length;
    const average =
      total > 0
        ? (readings.reduce((sum, r) => sum + r.value, 0) / total).toFixed(1)
        : '0';
    const recent = total > 0 ? readings[0].value : '--';
    return { total, average, recent };
  }, [readings]);

  const handleSubmit = () => {
    const numericValue = parseInt(inputValue, 10);

    // Validation: Number between 20 and 600
    if (isNaN(numericValue) || numericValue < 20 || numericValue > 600) {
      Alert.alert(
        'Invalid Input',
        'Please enter a numeric reading between 20 and 600 mg/dL.',
      );
      return;
    }

    const newReading: Reading = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      value: numericValue,
      timestamp: new Date(),
    };

    // Store in reverse chronological order (newest at top)
    setReadings([newReading, ...readings]);
    setInputValue('');
    Keyboard.dismiss();
  };

  const handleDelete = (id: string) => {
    setReadings(prev => prev.filter(r => r.id !== id));
  };

  const getBadgeData = (value: number) => {
    if (value > 180) {
      return { style: styles.badgeHigh, label: 'High' };
    }
    if (value >= 70) {
      return { style: styles.badgeNormal, label: 'Normal' };
    }
    return { style: styles.badgeLow, label: 'Low' };
  };

  const renderReadingRow = ({ item }: { item: Reading }) => {
    const { style, label } = getBadgeData(item.value);
    return (
      <View style={styles.row}>
        <View style={styles.rowInfo}>
          <Text style={styles.readingValueText}>{item.value} mg/dL</Text>
          <Text style={styles.timestampText}>{item.timestamp.toLocaleString()}</Text>
        </View>
        <View
          style={[styles.badge, style]}
          accessibilityLabel={`Status: ${label}`}
        />
        <TouchableOpacity
          onPress={() => handleDelete(item.id)}
          style={styles.deleteBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel="Delete reading"
        >
          <Text style={styles.deleteBtnText}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      {/* Summary Row */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Total</Text>
          <Text style={styles.summaryValue}>{summary.total}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Average</Text>
          <Text style={styles.summaryValue}>{summary.average}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Recent</Text>
          <Text style={styles.summaryValue}>{summary.recent}</Text>
        </View>
      </View>

      {/* Input Section */}
      <View style={styles.inputSection}>
        <TextInput
          style={styles.textInput}
          placeholder="Enter mg/dL reading"
          keyboardType="numeric"
          value={inputValue}
          onChangeText={setInputValue}
          placeholderTextColor="#8E8E93"
        />
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>Submit</Text>
        </TouchableOpacity>
      </View>

      {/* Readings List */}
      <FlatList
        data={readings}
        keyExtractor={item => item.id}
        renderItem={renderReadingRow}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No readings logged yet.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#D1D1D6',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
  },
  inputSection: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
  },
  textInput: {
    flex: 1,
    height: 44,
    backgroundColor: '#E5E5EA',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    marginRight: 10,
    color: '#000000',
  },
  submitBtn: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    borderRadius: 8,
    justifyContent: 'center',
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  rowInfo: {
    flex: 1,
  },
  readingValueText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
  },
  timestampText: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 4,
  },
  badge: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginHorizontal: 16,
  },
  badgeHigh: {
    backgroundColor: '#FF3B30', // Red
  },
  badgeNormal: {
    backgroundColor: '#4CD964', // Green
  },
  badgeLow: {
    backgroundColor: '#FF9500', // Orange
  },
  deleteBtn: {
    padding: 4,
  },
  deleteBtnText: {
    fontSize: 18,
    color: '#C7C7CC',
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#8E8E93',
    fontSize: 16,
  },
});

export default App;
