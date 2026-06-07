import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Keyboard,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import ReadingBarChart from '../components/ReadingBarChart';
import ReadingCard, { Reading } from '../components/ReadingCard';
import StatisticsPanel from '../components/StatisticsPanel';
import { styles } from '../styles/HomeStyles';
import { calculateAverage } from '../utils/calculateAverage';

const READINGS_STORAGE_KEY = '@jovision/readings';

const parseStoredReadings = (storedReadings: string) => {
  const parsedReadings = JSON.parse(storedReadings);

  if (!Array.isArray(parsedReadings)) {
    return [];
  }

  return parsedReadings.filter(
    (reading): reading is Reading =>
      typeof reading.id === 'string' &&
      typeof reading.value === 'number' &&
      typeof reading.timestamp === 'string',
  );
};

function HomeScreen() {
  const [readingInput, setReadingInput] = useState('');
  const [readings, setReadings] = useState<Reading[]>([]);
  const [isLoadingReadings, setIsLoadingReadings] = useState(true);

  const averageReading = useMemo(
    () => calculateAverage(readings.map(reading => reading.value)),
    [readings],
  );
  const mostRecentReading = readings[0]?.value;
  const statistics = useMemo(() => {
    const values = readings.map(reading => reading.value);
    const normalCount = values.filter(
      value => value >= 70 && value <= 180,
    ).length;

    return {
      highestReading: values.length > 0 ? Math.max(...values) : undefined,
      lowestReading: values.length > 0 ? Math.min(...values) : undefined,
      highCount: values.filter(value => value > 180).length,
      lowCount: values.filter(value => value < 70).length,
      normalPercentage:
        values.length > 0 ? Math.round((normalCount / values.length) * 100) : 0,
    };
  }, [readings]);

  useEffect(() => {
    const loadReadings = async () => {
      try {
        const storedReadings = await AsyncStorage.getItem(READINGS_STORAGE_KEY);

        setReadings(storedReadings ? parseStoredReadings(storedReadings) : []);
      } catch {
        Alert.alert('Storage error', 'Saved readings could not be loaded.');
      } finally {
        setIsLoadingReadings(false);
      }
    };

    loadReadings();
  }, []);

  const persistReadings = async (nextReadings: Reading[]) => {
    await AsyncStorage.setItem(
      READINGS_STORAGE_KEY,
      JSON.stringify(nextReadings),
    );
  };

  const handleInputChange = (text: string) => {
    setReadingInput(text.replace(/[^0-9]/g, ''));
  };

  const handleSubmit = async () => {
    const trimmedValue = readingInput.trim();
    const numericValue = Number(trimmedValue);

    if (
      trimmedValue.length === 0 ||
      Number.isNaN(numericValue) ||
      numericValue < 20 ||
      numericValue > 600
    ) {
      Alert.alert(
        'Invalid reading',
        'Please enter a number between 20 and 600 mg/dL.',
      );
      return;
    }

    const submittedAt = new Date();
    const newReading: Reading = {
      id: `${submittedAt.getTime()}-${numericValue}`,
      value: numericValue,
      timestamp: submittedAt.toLocaleString(),
    };

    const nextReadings = [newReading, ...readings];

    try {
      await persistReadings(nextReadings);
      const savedReadings = await AsyncStorage.getItem(READINGS_STORAGE_KEY);

      if (!savedReadings) {
        throw new Error('Readings were not written to storage.');
      }

      setReadings(nextReadings);
      setReadingInput('');
      Keyboard.dismiss();
    } catch {
      Alert.alert('Storage error', 'Reading could not be saved.');
    }
  };

  const handleDelete = async (id: string) => {
    const nextReadings = readings.filter(reading => reading.id !== id);

    try {
      await persistReadings(nextReadings);
      setReadings(nextReadings);
    } catch {
      Alert.alert('Storage error', 'Reading could not be deleted.');
    }
  };

  const handleClearAll = () => {
    if (readings.length === 0) {
      return;
    }

    Alert.alert(
      'Clear all readings?',
      'This will remove every saved blood sugar reading.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await persistReadings([]);
              setReadings([]);
            } catch {
              Alert.alert('Storage error', 'Readings could not be cleared.');
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Blood Sugar Log</Text>

      <View style={styles.inputRow}>
        <TextInput
          editable={!isLoadingReadings}
          keyboardType="numeric"
          onChangeText={handleInputChange}
          placeholder="Enter mg/dL reading"
          placeholderTextColor="#8792a2"
          returnKeyType="done"
          style={styles.input}
          value={readingInput}
        />
        <TouchableOpacity
          accessibilityRole="button"
          disabled={isLoadingReadings}
          onPress={handleSubmit}
          style={[
            styles.submitButton,
            isLoadingReadings && styles.submitButtonDisabled,
          ]}>
          <Text style={styles.submitButtonText}>Submit</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryText}>Total: {readings.length}</Text>
        <Text style={styles.summaryText}>Average: {averageReading || '--'}</Text>
        <Text style={styles.summaryText}>
          Recent: {mostRecentReading ?? '--'}
        </Text>
      </View>

      <StatisticsPanel {...statistics} />

      <ReadingBarChart readings={readings} />

      <TouchableOpacity
        accessibilityRole="button"
        disabled={readings.length === 0}
        onPress={handleClearAll}
        style={[
          styles.clearButton,
          readings.length === 0 && styles.clearButtonDisabled,
        ]}>
        <Text style={styles.clearButtonText}>Clear All</Text>
      </TouchableOpacity>

      <FlatList
        contentContainerStyle={styles.listContent}
        data={readings}
        keyExtractor={item => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No readings submitted yet.</Text>
        }
        renderItem={({ item }) => (
          <ReadingCard item={item} onDelete={handleDelete} />
        )}
      />
    </View>
  );
}

export default HomeScreen;
