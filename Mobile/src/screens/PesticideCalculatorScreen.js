import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from 'react-native';

const PESTICIDES = [
  {
    name: 'Phytophthora (Leaf Rot)',
    chemical: 'Bordeaux Mixture 1%',
    dosePerHectare: 500,
    unit: 'L',
    type: 'Fungicide',
    color: '#E3F2FD',
    dot: '#2196F3',
  },
  {
    name: 'Pollu Disease',
    chemical: 'Carbendazim 0.1%',
    dosePerHectare: 300,
    unit: 'L',
    type: 'Fungicide',
    color: '#F3E5F5',
    dot: '#9C27B0',
  },
  {
    name: 'Pepper Weevil',
    chemical: 'Quinalphos 0.05%',
    dosePerHectare: 400,
    unit: 'L',
    type: 'Insecticide',
    color: '#FFF3E0',
    dot: '#FF9800',
  },
  {
    name: 'Anthracnose',
    chemical: 'Mancozeb 0.2%',
    dosePerHectare: 350,
    unit: 'L',
    type: 'Fungicide',
    color: '#E8F5E9',
    dot: '#4CAF50',
  },
];

const SEVERITY_MULTIPLIER = { Low: 0.75, Moderate: 1.0, High: 1.25 };

const UNIT_TO_HECTARE = {
  Acre: 0.404686,
  Hectare: 1,
  Gunta: 0.010117,
};

export default function PesticideCalculatorScreen() {
  const [fieldSize, setFieldSize] = useState(1);
  const [unit, setUnit] = useState('Acre');
  const [severity, setSeverity] = useState('Moderate');
  const [selectedPesticide, setSelectedPesticide] = useState(null);
  const [result, setResult] = useState(null);

  const increment = () => setFieldSize((p) => parseFloat((p + 0.5).toFixed(1)));
  const decrement = () => { if (fieldSize > 0.5) setFieldSize((p) => parseFloat((p - 0.5).toFixed(1))); };

  const calculate = () => {
    if (!selectedPesticide) return;
    const hectares = fieldSize * UNIT_TO_HECTARE[unit];
    const multiplier = SEVERITY_MULTIPLIER[severity];
    const dose = (selectedPesticide.dosePerHectare * hectares * multiplier).toFixed(1);
    setResult({
      dose,
      unit: selectedPesticide.unit,
      chemical: selectedPesticide.chemical,
      disease: selectedPesticide.name,
      hectares: hectares.toFixed(2),
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Pesticide Calculator</Text>
      <Text style={styles.subtitle}>Black Pepper (Piper nigrum)</Text>

      {/* Disease / Pest Selector */}
      <Text style={styles.sectionTitle}>Select Disease / Pest</Text>
      <View style={styles.diseaseList}>
        {PESTICIDES.map((p) => (
          <TouchableOpacity
            key={p.name}
            style={[
              styles.diseaseCard,
              { backgroundColor: p.color },
              selectedPesticide?.name === p.name && styles.diseaseCardSelected,
            ]}
            onPress={() => { setSelectedPesticide(p); setResult(null); }}
          >
            <View style={styles.diseaseCardTop}>
              <View style={[styles.dot, { backgroundColor: p.dot }]} />
              <View style={[styles.typeBadge, { backgroundColor: p.dot + '33' }]}>
                <Text style={[styles.typeBadgeText, { color: p.dot }]}>{p.type}</Text>
              </View>
            </View>
            <Text style={styles.diseaseName}>{p.name}</Text>
            <Text style={styles.diseaseChemical}>{p.chemical}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.divider} />

      {/* Severity */}
      <Text style={styles.sectionTitle}>Infestation Severity</Text>
      <View style={styles.severityRow}>
        {['Low', 'Moderate', 'High'].map((s) => (
          <TouchableOpacity
            key={s}
            style={[
              styles.severityBtn,
              severity === s && styles.severityBtnActive,
              s === 'Low' && { borderColor: '#4CAF50' },
              s === 'Moderate' && { borderColor: '#FF9800' },
              s === 'High' && { borderColor: '#F44336' },
              severity === s && s === 'Low' && { backgroundColor: '#4CAF50' },
              severity === s && s === 'Moderate' && { backgroundColor: '#FF9800' },
              severity === s && s === 'High' && { backgroundColor: '#F44336' },
            ]}
            onPress={() => setSeverity(s)}
          >
            <Text style={[styles.severityText, severity === s && { color: '#fff' }]}>{s}</Text>
          </TouchableOpacity>
        ))}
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

      {/* Calculate */}
      <TouchableOpacity
        style={[styles.calculateBtn, !selectedPesticide && { opacity: 0.5 }]}
        onPress={calculate}
        disabled={!selectedPesticide}
      >
        <Text style={styles.calculateBtnText}>Calculate</Text>
      </TouchableOpacity>

      {/* Result */}
      {result && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>🧪 Pesticide Recommendation</Text>
          <Text style={styles.resultDisease}>{result.disease}</Text>
          <View style={styles.resultHighlight}>
            <Text style={styles.resultChemical}>{result.chemical}</Text>
            <Text style={styles.resultDose}>{result.dose} {result.unit}</Text>
            <Text style={styles.resultSub}>for {fieldSize} {unit} ({result.hectares} ha) — {severity} severity</Text>
          </View>
          <View style={styles.tipBox}>
            <Text style={styles.tipText}>
              💡 Spray in early morning or late evening. Avoid spraying before rain. Wear protective gear while applying pesticides.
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
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#1A1A2E', marginBottom: 12 },
  diseaseList: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  diseaseCard: {
    width: '47%', borderRadius: 14, padding: 14,
    borderWidth: 2, borderColor: 'transparent',
  },
  diseaseCardSelected: { borderColor: '#3A5BCD' },
  diseaseCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  typeBadge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  typeBadgeText: { fontSize: 10, fontWeight: '700' },
  diseaseName: { fontSize: 13, fontWeight: '800', color: '#1A1A2E', marginBottom: 4 },
  diseaseChemical: { fontSize: 11, color: '#666' },
  divider: { height: 1, backgroundColor: '#F0F0F5', marginBottom: 20 },
  severityRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  severityBtn: {
    flex: 1, borderRadius: 10, paddingVertical: 12,
    alignItems: 'center', borderWidth: 2,
  },
  severityText: { fontSize: 14, fontWeight: '700', color: '#1A1A2E' },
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
  calculateBtn: {
    backgroundColor: '#3A5BCD', borderRadius: 14,
    paddingVertical: 18, alignItems: 'center', marginBottom: 20,
  },
  calculateBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  resultCard: {
    backgroundColor: '#F8F9FF', borderRadius: 20, padding: 20,
    gap: 12, borderWidth: 1, borderColor: '#E0E4FF',
  },
  resultTitle: { fontSize: 14, fontWeight: '800', color: '#1A1A2E' },
  resultDisease: { fontSize: 16, fontWeight: '700', color: '#3A5BCD' },
  resultHighlight: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16,
    alignItems: 'center', gap: 6,
  },
  resultChemical: { fontSize: 14, color: '#555', fontWeight: '600' },
  resultDose: { fontSize: 28, fontWeight: '800', color: '#1A1A2E' },
  resultSub: { fontSize: 12, color: '#888', textAlign: 'center' },
  tipBox: {
    backgroundColor: '#FFFDE7', borderRadius: 12, padding: 14,
    borderLeftWidth: 3, borderLeftColor: '#FFC107',
  },
  tipText: { fontSize: 12, color: '#555', lineHeight: 18 },
});