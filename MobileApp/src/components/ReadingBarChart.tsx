import React from 'react';
import { Text, View } from 'react-native';
import { Reading } from './ReadingCard';
import { styles } from '../styles/HomeStyles';
import { getBadgeColor, getReadingStatus } from '../utils/getBadgeColor';

const TOTAL_BAR_WIDTH = 220;

type ReadingBarChartProps = {
  readings: Reading[];
};

function ReadingBarChart({ readings }: ReadingBarChartProps) {
  const chartReadings = readings.slice(0, 7);
  const maxValue = Math.max(...chartReadings.map(reading => reading.value), 0);

  return (
    <View style={styles.chartPanel}>
      <Text style={styles.sectionTitle}>Last 7 Readings</Text>

      {chartReadings.length === 0 ? (
        <Text style={styles.emptyChartText}>No readings to chart yet.</Text>
      ) : (
        chartReadings.map(reading => {
          const barWidth =
            maxValue === 0
              ? 0
              : Math.max((reading.value / maxValue) * TOTAL_BAR_WIDTH, 18);

          return (
            <View key={reading.id} style={styles.chartRow}>
              <Text style={styles.chartValue}>{reading.value}</Text>
              <View style={[styles.chartTrack, { width: TOTAL_BAR_WIDTH }]}>
                <View
                  style={[
                    styles.chartBar,
                    getBadgeColor(reading.value),
                    { width: barWidth },
                  ]}>
                  <Text style={styles.chartBarText}>
                    {getReadingStatus(reading.value)}
                  </Text>
                </View>
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

export default ReadingBarChart;
