import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Keyboard,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import ReadingCard, { Reading } from '../components/ReadingCard';
import { styles } from '../styles/HomeStyles';
import { calculateAverage } from '../utils/calculateAverage';

function HomeScreen() {
  const [readingInput, setReadingInput] = useState('');
  const [readings, setReadings] = useState<Reading[]>([]);

  const averageReading = useMemo(
    () => calculateAverage(readings.map(reading => reading.value)),
    [readings],
  );
  const mostRecentReading = readings[0]?.value;

  const handleInputChange = (text: string) => {
    setReadingInput(text.replace(/[^0-9]/g, ''));
  };

  const handleSubmit = () => {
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

    setReadings(currentReadings => [newReading, ...currentReadings]);
    setReadingInput('');
    Keyboard.dismiss();
  };

  const handleDelete = (id: string) => {
    setReadings(currentReadings =>
      currentReadings.filter(reading => reading.id !== id),
    );
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Blood Sugar Log</Text>

      <View style={styles.inputRow}>
        <TextInput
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
          onPress={handleSubmit}
          style={styles.submitButton}>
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
