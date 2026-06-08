import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { styles } from '../styles/HomeStyles';

type AssessmentData = {
  risk: 'Low' | 'Moderate' | 'High';
  mean: number;
  std_dev: number;
  high_reading_percent: number;
  low_reading_percent: number;
  explanation: string;
  recommendation: string;
};

type AssessmentModalProps = {
  visible: boolean;
  loading: boolean;
  data: AssessmentData | null;
  error: string | null;
  onClose: () => void;
};

function AssessmentModal({
  visible,
  loading,
  data,
  error,
  onClose,
}: AssessmentModalProps) {
  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'High':
        return '#ef4444'; // Red
      case 'Moderate':
        return '#f97316'; // Orange
      case 'Low':
        return '#16a34a'; // Green
      default:
        return '#64748b';
    }
  };

  const getRiskBgColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'High':
        return '#fee2e2';
      case 'Moderate':
        return '#ffedd5';
      case 'Low':
        return '#dcfce7';
      default:
        return '#f1f5f9';
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>AI Risk Assessment</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.modalCloseBtn}>×</Text>
            </TouchableOpacity>
          </View>

          {loading && (
            <View style={styles.modalLoadingContainer}>
              <ActivityIndicator size="large" color="#2563eb" />
              <Text style={styles.modalLoadingText}>
                Analyzing your readings...
              </Text>
            </View>
          )}

          {error && !loading && (
            <View style={styles.modalErrorContainer}>
              <Text style={styles.modalErrorText}>{error}</Text>
              <TouchableOpacity
                style={styles.modalErrorButton}
                onPress={onClose}>
                <Text style={styles.modalErrorButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          )}

          {data && !loading && (
            <ScrollView style={styles.modalScrollContent}>
              {/* Risk Level */}
              <View
                style={[
                  styles.riskLevelCard,
                  { backgroundColor: getRiskBgColor(data.risk) },
                ]}>
                <Text style={styles.riskLevelLabel}>Risk Level</Text>
                <Text
                  style={[
                    styles.riskLevelValue,
                    { color: getRiskColor(data.risk) },
                  ]}>
                  {data.risk}
                </Text>
              </View>

              {/* Statistics */}
              <View style={styles.statsContainer}>
                <View style={styles.statBox}>
                  <Text style={styles.statBoxLabel}>Mean (Average)</Text>
                  <Text style={styles.statBoxValue}>{data.mean}</Text>
                  <Text style={styles.statBoxUnit}>mg/dL</Text>
                </View>

                <View style={styles.statBox}>
                  <Text style={styles.statBoxLabel}>Std. Deviation</Text>
                  <Text style={styles.statBoxValue}>
                    ±{data.std_dev}
                  </Text>
                  <Text style={styles.statBoxUnit}>mg/dL</Text>
                </View>

                <View style={styles.statBox}>
                  <Text style={styles.statBoxLabel}>High Readings</Text>
                  <Text style={styles.statBoxValue}>
                    {data.high_reading_percent}%
                  </Text>
                  <Text style={styles.statBoxUnit}>above 180</Text>
                </View>

                <View style={styles.statBox}>
                  <Text style={styles.statBoxLabel}>Low Readings</Text>
                  <Text style={styles.statBoxValue}>
                    {data.low_reading_percent}%
                  </Text>
                  <Text style={styles.statBoxUnit}>below 70</Text>
                </View>
              </View>

              {/* Explanation */}
              <View style={styles.explanationSection}>
                <Text style={styles.explanationTitle}>Analysis</Text>
                <Text style={styles.explanationText}>{data.explanation}</Text>
              </View>

              {/* Recommendation */}
              <View style={styles.recommendationSection}>
                <Text style={styles.recommendationTitle}>Recommendation</Text>
                <Text style={styles.recommendationText}>
                  {data.recommendation}
                </Text>
              </View>

              {/* Close Button */}
              <TouchableOpacity
                style={styles.modalCloseButtonBottom}
                onPress={onClose}>
                <Text style={styles.modalCloseButtonText}>Close</Text>
              </TouchableOpacity>
            </ScrollView>
          )}

          {!loading && !error && !data && (
            <View style={styles.modalEmptyContainer}>
              <Text style={styles.modalEmptyText}>
                No assessment data available
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

export default AssessmentModal;
