import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from 'react-native';

const SEASON_MULTIPLIER = { 'Peak Season': 1.0, 'Off Season': 0.6, 'Normal': 0.8 };
const VINE_AGE_MULTIPLIER = { '1-3 years': 0.3, '4-7 years': 0.8, '8+ years': 1.0 };
const KG_PER_VINE = 2.5; // avg kg of green pepper per vine at peak
const GREEN_TO_DRY = 0.33; // 3kg green = 1kg dry
const PRICE_PER_KG_DRY = 400; // approx INR per kg dry pepper

const UNIT_TO_HECTARE = {
  Acre: 0.404686,
  Hectare: 1,
  Gunta: 0.010117,
};

const VINES_PER_HECTARE = 1600; // standard planting density

export default function FarmingCalculatorScreen() {
  const [fieldSize, setFieldSize] = useState(1);
  const [unit, setUnit] = useState('Acre');
  const [season, setSeason] = useState('Normal');
  const [vineAge, setVineAge] = useState('4-7 years');
  const [result, setResult] = useState(null);

  const increment = () => setFieldSize((p) => parseFloat((p + 0.5).toFixed(1)));
  const decrement = () => { if (fieldSize > 0.5) setFieldSize((p) => parseFloat((p - 0.5).toFixed(1))); };

  const calculate = () => {
    const hectares = fieldSize * UNIT_TO_HECTARE[unit];
    const totalVines = Math.round(VINES_PER_HECTARE * hectares);
    const seasonMult = SEASON_MULTIPLIER[season];
    const ageMult = VINE_AGE_MULTIPLIER[vineAge];

    const greenYield = (totalVines * KG_PER_VINE * seasonMult * ageMult).toFixed(1);
    const dryYield = (parseFloat(greenYield) * GREEN_TO_DRY).toFixed(1);
    const revenue = (parseFloat(dryYield) * PRICE_PER_KG_DRY).toFixed(0);

    setResult({
      totalVines,
      greenYield,
      dryYield,
      revenue,
      hectares: hectares.toFixed(2),
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Farming Calculator</Text>
      <Text style={styles.subtitle}>Black Pepper Yield Estimator</Text>

      {/* Reference Info */}
      <View style={styles.refRow}>
        <View style={styles.refCard}>
          <Text style={styles.refValue}>1,600</Text>
          <Text style={styles.refLabel}>Vines/hectare</Text>
        </View>
        <View style={styles.refCard}>
          <Text style={styles.refValue}>2.5 kg</Text>
          <Text style={styles.refLabel}>Green/vine</Text>
        </View>
        <View style={styles.refCard}>
          <Text style={styles.refValue}>3:1</Text>
          <Text style={styles.refLabel}>Green:Dry ratio</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Field Size */}
      <Text style={styles.sectionTitle}>Field Size</Text>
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

      {/* Unit */}
      <Text style={styles.unitLabel}>Unit</Text>
      <View style={styles.unitRow}>
        {['Acre', 'Hectare', 'Gunta'].map((u) => (
          <TouchableOpacity key={u} style={styles.radioRow} onPress={() => setUnit(u)}>
            <View style={styles.radioOuter}>
              {unit === u && <View style={styles.radioInner} />}
            </View>
            <Text style={styles.radioLabel}>{u}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.divider} />

      {/* Vine Age */}
      <Text style={styles.sectionTitle}>Vine Age</Text>
      <View style={styles.optionRow}>
        {['1-3 years', '4-7 years', '8+ years'].map((a) => (
          <TouchableOpacity
            key={a}
            style={[styles.optionBtn, vineAge === a && styles.optionBtnActive]}
            onPress={() => setVineAge(a)}
          >
            <Text style={[styles.optionText, vineAge === a && styles.optionTextActive]}>{a}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.divider} />

      {/* Season */}
      <Text style={styles.sectionTitle}>Harvest Season</Text>
      <View style={styles.optionRow}>
        {['Normal', 'Peak Season', 'Off Season'].map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.optionBtn, season === s && styles.optionBtnActive]}
            onPress={() => setSeason(s)}
          >
            <Text style={[styles.optionText, season === s && styles.optionTextActive]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Info Box */}
      <View style={styles.infoBox}>
        <Text style={styles.infoIcon}>🌾</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.infoTitle}>Harvest Season Info</Text>
          <Text style={styles.infoText}>
            Black pepper is harvested Nov–Jan. Peak season yields are highest. Prices are estimated at ₹400/kg dry pepper (market rate varies).
          </Text>
        </View>
      </View>

      {/* Calculate */}
      <TouchableOpacity style={styles.calculateBtn} onPress={calculate}>
        <Text style={styles.calculateBtnText}>Calculate Yield</Text>
      </TouchableOpacity>

      {/* Result */}
      {result && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>🌿 Yield Estimate</Text>
          <Text style={styles.resultSub}>
            {fieldSize} {unit} ({result.hectares} ha) · {result.totalVines} vines · {vineAge} · {season}
          </Text>

          <View style={styles.resultGrid}>
            <View style={[styles.resultItem, { backgroundColor: '#E8F5E9' }]}>
              <Text style={styles.resultItemIcon}>🟢</Text>
              <Text style={styles.resultItemLabel}>Green Pepper</Text>
              <Text style={styles.resultItemValue}>{result.greenYield} kg</Text>
            </View>
            <View style={[styles.resultItem, { backgroundColor: '#FFF3E0' }]}>
              <Text style={styles.resultItemIcon}>🟤</Text>
              <Text style={styles.resultItemLabel}>Dry Pepper</Text>
              <Text style={styles.resultItemValue}>{result.dryYield} kg</Text>
            </View>
          </View>

          <View style={styles.revenueCard}>
            <Text style={styles.revenueLabel}>Estimated Revenue</Text>
            <Text style={styles.revenueValue}>₹ {parseInt(result.revenue).toLocaleString()}</Text>
            <Text style={styles.revenueSub}>@ ₹{PRICE_PER_KG_DRY}/kg dry pepper</Text>
          </View>

          <View style={styles.tipBox}>
            <Text style={styles.tipText}>
              💡 Actual yield varies based on soil quality, rainfall, plant health, and care. This is an estimate based on standard conditions.
            </Text>
          </View>
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20 },
  title: { fontSize: 24, fontWeight: '800', color: '#1A1A2E', marginTop: 20, marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#888', fontStyle: 'italic', marginBottom: 20 },
  refRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  refCard: {
    flex: 1, backgroundColor: '#F0F0F5', borderRadius: 14, padding: 14, alignItems: 'center',
  },
  refValue: { fontSize: 16, fontWeight: '800', color: '#3A5BCD' },
  refLabel: { fontSize: 11, color: '#888', marginTop: 4, textAlign: 'center' },
  divider: { height: 1, backgroundColor: '#F0F0F5', marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#1A1A2E', marginBottom: 12 },
  fieldSizeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  circleBtn: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#E8EAF6', justifyContent: 'center', alignItems: 'center',
  },
  circleBtnText: { fontSize: 24, fontWeight: '700', color: '#3A5BCD' },
  fieldSizeBox: {
    flex: 1, backgroundColor: '#F0F0F5', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  fieldSizeValue: { fontSize: 22, fontWeight: '800', color: '#1A1A2E' },
  fieldSizeUnit: { fontSize: 13, color: '#888', marginTop: 2 },
  unitLabel: { fontSize: 14, fontWeight: '700', color: '#1A1A2E', marginBottom: 10 },
  unitRow: { flexDirection: 'row', gap: 20, marginBottom: 20 },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  radioOuter: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: '#3A5BCD',
    justifyContent: 'center', alignItems: 'center',
  },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#3A5BCD' },
  radioLabel: { fontSize: 14, color: '#1A1A2E', fontWeight: '500' },
  optionRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  optionBtn: {
    flex: 1, borderRadius: 10, paddingVertical: 12, alignItems: 'center',
    borderWidth: 2, borderColor: '#E0E0E0', backgroundColor: '#F9F9F9',
  },
  optionBtnActive: { borderColor: '#3A5BCD', backgroundColor: '#3A5BCD' },
  optionText: { fontSize: 12, fontWeight: '700', color: '#555' },
  optionTextActive: { color: '#fff' },
  infoBox: {
    backgroundColor: '#F0F0F5', borderRadius: 14, padding: 16,
    flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginBottom: 20,
  },
  infoIcon: { fontSize: 24 },
  infoTitle: { fontSize: 13, fontWeight: '700', color: '#1A1A2E', marginBottom: 4 },
  infoText: { fontSize: 12, color: '#666', lineHeight: 18 },
  calculateBtn: {
    backgroundColor: '#3A5BCD', borderRadius: 14,
    paddingVertical: 18, alignItems: 'center', marginBottom: 20,
  },
  calculateBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  resultCard: {
    backgroundColor: '#F8F9FF', borderRadius: 20, padding: 20,
    gap: 14, borderWidth: 1, borderColor: '#E0E4FF',
  },
  resultTitle: { fontSize: 15, fontWeight: '800', color: '#1A1A2E' },
  resultSub: { fontSize: 12, color: '#888' },
  resultGrid: { flexDirection: 'row', gap: 10 },
  resultItem: {
    flex: 1, borderRadius: 14, padding: 16, alignItems: 'center', gap: 6,
  },
  resultItemIcon: { fontSize: 24 },
  resultItemLabel: { fontSize: 12, color: '#666', fontWeight: '600' },
  resultItemValue: { fontSize: 20, fontWeight: '800', color: '#1A1A2E' },
  revenueCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 20,
    alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: '#E0E0E0',
  },
  revenueLabel: { fontSize: 13, color: '#888', fontWeight: '600' },
  revenueValue: { fontSize: 32, fontWeight: '800', color: '#4CAF50' },
  revenueSub: { fontSize: 12, color: '#aaa' },
  tipBox: {
    backgroundColor: '#FFFDE7', borderRadius: 12, padding: 14,
    borderLeftWidth: 3, borderLeftColor: '#FFC107',
  },
  tipText: { fontSize: 12, color: '#555', lineHeight: 18 },
});