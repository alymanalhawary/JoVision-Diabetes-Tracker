import React from 'react';
import { Text, View } from 'react-native';
import { styles } from '../styles/HomeStyles';

type StatisticsPanelProps = {
  highestReading?: number;
  lowestReading?: number;
  highCount: number;
  lowCount: number;
  normalPercentage: number;
};

function StatisticsPanel({
  highestReading,
  lowestReading,
  highCount,
  lowCount,
  normalPercentage,
}: StatisticsPanelProps) {
  return (
    <View style={styles.statisticsPanel}>
      <Text style={styles.sectionTitle}>Statistics</Text>

      <View style={styles.statisticsGrid}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Highest</Text>
          <Text style={styles.statValue}>{highestReading ?? '--'}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Lowest</Text>
          <Text style={styles.statValue}>{lowestReading ?? '--'}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>High</Text>
          <Text style={styles.statValue}>{highCount}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Low</Text>
          <Text style={styles.statValue}>{lowCount}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Normal</Text>
          <Text style={styles.statValue}>{normalPercentage}%</Text>
        </View>
      </View>
    </View>
  );
}

export default StatisticsPanel;
