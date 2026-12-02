import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { API } from '../api';

const getRiskColor = (risk) => {
  if (risk === 0) return '#4CAF50';
  if (risk <= 1) return '#FF9800';
  return '#F44336';
};

const getRiskLabel = (risk) => {
  if (risk === 0) return 'Healthy';
  if (risk <= 1) return 'Moderate';
  return 'High Risk';
};

export default function HistoryScreen() {
  const { user, token } = useAuth();
  const navigation = useNavigation();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

const fetchHistory = async () => {
  if (!user || !token) return;

  setLoading(true);

  try {
    const data = await API.getHistory(user.phone, token);

    if (Array.isArray(data)) {
      setHistory(data);
    } else {
      console.error('History API error:', data);
      setHistory([]);
    }

  } catch (error) {
    console.error('Failed to fetch history:', error);
    setHistory([]);
  } finally {
    setLoading(false);
  }
  };

  useFocusEffect(
    useCallback(() => {
      if (user && token) {
        fetchHistory();
      }
    }, [user, token])
  );
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchHistory();
    setRefreshing(false);
  };

  if (!user) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Please login to show your history here</Text>
        <TouchableOpacity
          style={styles.goToProfileBtn}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.goToProfileText}>Go to Profile for logging in 👉</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.emptyContainer}>
        <ActivityIndicator size="large" color="#3A5BCD" />
      </View>
    );
  }

  const renderItem = ({ item, index }) => (
    <View style={styles.historyCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardIndex}>#{index + 1}</Text>
        <View style={[styles.riskBadge, { backgroundColor: getRiskColor(item.risk) }]}>
          <Text style={styles.riskBadgeText}>{getRiskLabel(item.risk)}</Text>
        </View>
      </View>
      <Text style={styles.predictionText}>{item.prediction ?? item.class}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.cardMeta}>
          Confidence: {item.confidence !== undefined
            ? (item.confidence * 100).toFixed(1) + '%'
            : '—'}
        </Text>
        {item.date && <Text style={styles.cardMeta}>{item.date}</Text>}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Detection History</Text>
      {history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🌿</Text>
          <Text style={styles.emptyText}>No predictions yet.</Text>
          <Text style={styles.emptySubText}>Start by scanning a pepper leaf!</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(_, i) => String(i)}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 30 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F0F5',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1A1A2E',
    marginBottom: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F0F5',
    paddingHorizontal: 30,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 17,
    color: '#555',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptySubText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  goToProfileBtn: {
    backgroundColor: '#4CAF50',
    borderRadius: 30,
    paddingVertical: 16,
    paddingHorizontal: 28,
  },
  goToProfileText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  historyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardIndex: {
    fontSize: 13,
    color: '#aaa',
    fontWeight: '600',
  },
  riskBadge: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  riskBadgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  predictionText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1A2E',
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardMeta: {
    fontSize: 13,
    color: '#888',
  },
});