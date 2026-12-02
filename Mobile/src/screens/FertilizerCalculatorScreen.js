import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, TextInput,
} from 'react-native';

const NPK_PER_HECTARE = { N: 100, P: 40, K: 140 };

const UNIT_TO_HECTARE = {
  Hectare: 1,
  Acre: 0.404686,
  Gunta: 0.010117,
};

export default function FertilizerCalculatorScreen() {
  const [fieldSize, setFieldSize] = useState(1);
  const [unit, setUnit] = useState('Acre');
  const [result, setResult] = useState(null);

  const increment = () => setFieldSize((prev) => parseFloat((prev + 0.5).toFixed(1)));
  const decrement = () => {
    if (fieldSize > 0.5) setFieldSize((prev) => parseFloat((prev - 0.5).toFixed(1)));
  };

  const calculate = () => {
    const hectares = fieldSize * UNIT_TO_HECTARE[unit];

    // NPK in kg
    const N = (NPK_PER_HECTARE.N * hectares).toFixed(1);
    const P = (NPK_PER_HECTARE.P * hectares).toFixed(1);
    const K = (NPK_PER_HECTARE.K * hectares).toFixed(1);

    // Common fertilizer equivalents
    const urea = (parseFloat(N) / 0.46).toFixed(1);           // Urea is 46% N
    const ssp = (parseFloat(P) / 0.16).toFixed(1);            // SSP is 16% P2O5
    const mop = (parseFloat(K) / 0.6).toFixed(1);             // MOP is 60% K2O

    setResult({ N, P, K, urea, ssp, mop, hectares: hectares.toFixed(2) });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Fertilizer Calculator</Text>
      <Text style={styles.subtitle}>Black Pepper (Piper nigrum)</Text>

      {/* NPK Reference Cards */}
      <Text style={styles.sectionTitle}>Nutrient quantities ℹ️</Text>
      <Text style={styles.sectionSub}>Recommended nutrient ratio for black pepper</Text>

      <View style={styles.npkRow}>
        <View style={styles.npkCard}>
          <Text style={styles.npkLabel}>N:</Text>
          <Text style={styles.npkValue}>100 kg</Text>
          <Text style={styles.npkUnit}>per hectare</Text>
        </View>
        <View style={styles.npkCard}>
          <Text style={styles.npkLabel}>P:</Text>
          <Text style={styles.npkValue}>40 kg</Text>
          <Text style={styles.npkUnit}>per hectare</Text>
        </View>
        <View style={styles.npkCard}>
          <Text style={styles.npkLabel}>K:</Text>
          <Text style={styles.npkValue}>140 kg</Text>
          <Text style={styles.npkUnit}>per hectare</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Field Size */}
      <Text style={styles.sectionTitle}>Field size</Text>
      <View style={styles.fieldSizeRow}>
        <TouchableOpacity style={styles.circleBtn} onPress={decrement}>
          <Text style={styles.circleBtnText}>−</Text>
        </TouchableOpacity>
        <View style={styles.fieldSizeBox}>
          <Text style={styles.fieldSizeValue}>{fieldSize}</Text>
          <Text style={styles.fieldSizeUnit}>{unit}</Text>
        </View>
        <TouchableOpacity style={styles.circleBtn} onPress={increment}>
          <Text style={styles.circleBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Unit Selector */}
      <Text style={styles.unitLabel}>Unit</Text>
      <View style={styles.unitRow}>
        {['Acre', 'Hectare', 'Gunta'].map((u) => (
          <TouchableOpacity
            key={u}
            style={styles.radioRow}
            onPress={() => setUnit(u)}
          >
            <View style={styles.radioOuter}>
              {unit === u && <View style={styles.radioInner} />}
            </View>
            <Text style={styles.radioLabel}>{u}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Info Box */}
      <View style={styles.infoBox}>
        <Text style={styles.infoIcon}>🌱</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.infoTitle}>Black Pepper Fertilizer Schedule</Text>
          <Text style={styles.infoText}>
            Apply in 2 splits — 50% at onset of monsoon (May–June) and 50% after monsoon (September–October).
          </Text>
        </View>
      </View>

      {/* Calculate Button */}
      <TouchableOpacity style={styles.calculateBtn} onPress={calculate}>
        <Text style={styles.calculateBtnText}>Calculate</Text>
      </TouchableOpacity>

      {/* Result */}
      {result && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>📊 Results for {fieldSize} {unit} ({result.hectares} ha)</Text>

          <Text style={styles.resultSection}>Required Nutrients (kg)</Text>
          <View style={styles.resultRow}>
            <View style={[styles.resultItem, { backgroundColor: '#E3F2FD' }]}>
              <Text style={styles.resultItemLabel}>Nitrogen (N)</Text>
              <Text style={styles.resultItemValue}>{result.N} kg</Text>
            </View>
            <View style={[styles.resultItem, { backgroundColor: '#F3E5F5' }]}>
              <Text style={styles.resultItemLabel}>Phosphorus (P)</Text>
              <Text style={styles.resultItemValue}>{result.P} kg</Text>
            </View>
            <View style={[styles.resultItem, { backgroundColor: '#E8F5E9' }]}>
              <Text style={styles.resultItemLabel}>Potassium (K)</Text>
              <Text style={styles.resultItemValue}>{result.K} kg</Text>
            </View>
          </View>

          <Text style={styles.resultSection}>Fertilizer to Apply</Text>
          <View style={styles.fertilizerTable}>
            <View style={styles.fertRow}>
              <Text style={styles.fertName}>🟡 Urea (46% N)</Text>
              <Text style={styles.fertQty}>{result.urea} kg</Text>
            </View>
            <View style={styles.fertRow}>
              <Text style={styles.fertName}>⚪ SSP (16% P₂O₅)</Text>
              <Text style={styles.fertQty}>{result.ssp} kg</Text>
            </View>
            <View style={styles.fertRow}>
              <Text style={styles.fertName}>🔴 MOP (60% K₂O)</Text>
              <Text style={styles.fertQty}>{result.mop} kg</Text>
            </View>
          </View>

          <View style={styles.tipBox}>
            <Text style={styles.tipText}>
              💡 Apply organic manure (compost/FYM) @ 10 kg per vine before chemical fertilizers for best results.
            </Text>
          </View>
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A1A2E',
    marginTop: 20,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#888',
    fontStyle: 'italic',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  sectionSub: {
    fontSize: 13,
    color: '#888',
    marginBottom: 14,
  },
  npkRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  npkCard: {
    flex: 1,
    backgroundColor: '#F0F0F5',
    borderRadius: 14,
    padding: 14,
  },
  npkLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1A1A2E',
  },
  npkValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#3A5BCD',
    marginTop: 4,
  },
  npkUnit: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F5',
    marginBottom: 20,
  },
  fieldSizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  circleBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#E8EAF6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleBtnText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#3A5BCD',
  },
  fieldSizeBox: {
    flex: 1,
    backgroundColor: '#F0F0F5',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  fieldSizeValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A2E',
  },
  fieldSizeUnit: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  unitLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 10,
  },
  unitRow: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 20,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#3A5BCD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3A5BCD',
  },
  radioLabel: {
    fontSize: 14,
    color: '#1A1A2E',
    fontWeight: '500',
  },
  infoBox: {
    backgroundColor: '#F0F0F5',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  infoIcon: {
    fontSize: 24,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  calculateBtn: {
    backgroundColor: '#3A5BCD',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 20,
  },
  calculateBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
  resultCard: {
    backgroundColor: '#F8F9FF',
    borderRadius: 20,
    padding: 20,
    gap: 14,
    borderWidth: 1,
    borderColor: '#E0E4FF',
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1A1A2E',
  },
  resultSection: {
    fontSize: 13,
    fontWeight: '700',
    color: '#555',
    marginTop: 4,
  },
  resultRow: {
    flexDirection: 'row',
    gap: 8,
  },
  resultItem: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  resultItemLabel: {
    fontSize: 11,
    color: '#666',
    fontWeight: '600',
    textAlign: 'center',
  },
  resultItemValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1A2E',
    marginTop: 4,
  },
  fertilizerTable: {
    backgroundColor: '#fff',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEE',
  },
  fertRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F5',
  },
  fertName: {
    fontSize: 14,
    color: '#1A1A2E',
    fontWeight: '600',
  },
  fertQty: {
    fontSize: 15,
    fontWeight: '800',
    color: '#3A5BCD',
  },
  tipBox: {
    backgroundColor: '#FFFDE7',
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: '#FFC107',
  },
  tipText: {
    fontSize: 12,
    color: '#555',
    lineHeight: 18,
  },
});