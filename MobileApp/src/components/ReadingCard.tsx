import React from 'react';
import { Pressable, Text, View } from 'react-native';
import {
  getBadgeColor,
  getBadgeTextColor,
  getReadingStatus,
} from '../utils/getBadgeColor';
import { styles } from '../styles/HomeStyles';

export type Reading = {
  id: string;
  value: number;
  timestamp: string;
};

type ReadingCardProps = {
  item: Reading;
  onDelete: (id: string) => void;
};

function ReadingCard({ item, onDelete }: ReadingCardProps) {
  return (
    <View style={styles.readingRow}>
      <View style={styles.readingDetails}>
        <Text style={styles.readingValue}>{item.value} mg/dL</Text>
        <Text style={styles.timestamp}>{item.timestamp}</Text>
      </View>

      <View style={styles.rowActions}>
        <View style={[styles.badge, getBadgeColor(item.value)]}>
          <Text style={[styles.badgeText, { color: getBadgeTextColor(item.value) }]}>
            {getReadingStatus(item.value)}
          </Text>
        </View>

        <Pressable
          accessibilityLabel={`Delete ${item.value} mg/dL reading`}
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => onDelete(item.id)}
          style={({ pressed }) => [
            styles.deleteButton,
            pressed && styles.deleteButtonPressed,
          ]}>
          <Text style={styles.deleteIcon}>×</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default ReadingCard;
