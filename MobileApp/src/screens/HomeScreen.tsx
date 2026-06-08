import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Keyboard,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// Workaround: cast FlatList to `any` to avoid type mismatches with installed RN types
const AnyFlatList: any = FlatList;
import AssessmentModal from '../components/AssessmentModal';
import ReadingBarChart from '../components/ReadingBarChart';
import ReadingCard, { Reading } from '../components/ReadingCard';
import StatisticsPanel from '../components/StatisticsPanel';
import { styles } from '../styles/HomeStyles';
import { calculateAverage } from '../utils/calculateAverage';

const READINGS_STORAGE_KEY = '@jovision/readings';

// Use emulator-friendly defaults and override for physical devices.
// For a real device, replace with your machine IP e.g. 'http://192.168.1.50:5000'.
const BACKEND_BASE_URL = Platform.select({
  android: 'http://10.0.2.2:5000',
  ios: 'http://localhost:5000',
}) || 'http://localhost:5000';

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
  
  // Assessment modal state
  const [assessmentModalVisible, setAssessmentModalVisible] = useState(false);
  const [assessmentLoading, setAssessmentLoading] = useState(false);
  const [assessmentData, setAssessmentData] = useState<any>(null);
  const [assessmentError, setAssessmentError] = useState<string | null>(null);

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
      setReadings(nextReadings);
      setReadingInput('');
      Keyboard.dismiss();
    } catch (error) {
      console.error('Failed to save reading', error);
      Alert.alert(
        'Storage error',
        error instanceof Error
          ? error.message
          : 'Reading could not be saved.',
      );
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

  const handleGetAssessment = async () => {
    if (readings.length === 0) {
      Alert.alert('No readings', 'Add some readings before requesting an assessment.');
      return;
    }

    setAssessmentModalVisible(true);
    setAssessmentLoading(true);
    setAssessmentError(null);
    setAssessmentData(null);

    try {
      const API_URL = `${BACKEND_BASE_URL}/assess`;
      
      // If testing on a physical device, replace BACKEND_BASE_URL with your computer's local IP.
      // Example: const BACKEND_BASE_URL = 'http://192.168.1.50:5000';
      const readingValues = readings.map(r => r.value);
      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ readings: readingValues }),
      });

      const json = await response.json();

      if (!response.ok) {
        const message = json?.error || 'Failed to get assessment';
        throw new Error(message);
      }

      setAssessmentData(json);
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : 'Unable to connect to the assessment service. Make sure the Flask server is running and your IP is correct.';
      setAssessmentError(errorMessage);
      Alert.alert('Assessment failed', errorMessage);
    } finally {
      setAssessmentLoading(false);
    }
  };

  const handleCloseAssessmentModal = () => {
    setAssessmentModalVisible(false);
    setAssessmentData(null);
    setAssessmentError(null);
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
        onPress={handleGetAssessment}
        style={[
          styles.assessmentButton,
          readings.length === 0 && styles.assessmentButtonDisabled,
        ]}>
        <Text style={styles.assessmentButtonText}>Get AI Assessment</Text>
      </TouchableOpacity>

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

      <AnyFlatList
        style={styles.listContent}
        data={readings}
        keyExtractor={(item: Reading) => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No readings submitted yet.</Text>
        }
        renderItem={({ item }: { item: Reading }) => (
          <ReadingCard item={item} onDelete={handleDelete} />
        )}
      />

      <AssessmentModal
        visible={assessmentModalVisible}
        loading={assessmentLoading}
        data={assessmentData}
        error={assessmentError}
        onClose={handleCloseAssessmentModal}
      />
    </View>
  );
}

export default HomeScreen;
