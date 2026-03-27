import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, SafeAreaView, ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Colors, Typography, Spacing, Radius } from '../../utils/theme';
import { StepDots } from '../../components/StepDots';

const AGE_BANDS = [
  { key: '5-6', label: '5–6', sub: 'Little roots' },
  { key: '7-8', label: '7–8', sub: 'Growing' },
  { key: '9-10', label: '9–10', sub: 'Branching' },
  { key: '11-13', label: '11–13', sub: 'Beneath early' },
  { key: '14-16', label: '14–16', sub: 'Beneath deep' },
];

export function AddChildScreen() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const [childName, setChildName] = useState('');
  const [ageBand, setAgeBand] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleContinue = () => {
    if (!childName.trim()) { setError('What do they like to be called?'); return; }
    if (!ageBand) { setError('Please select an age range'); return; }
    nav.navigate('Pace', { ...route.params, child_name: childName, age_band: ageBand });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        <StepDots total={5} current={3} />
        <Text style={styles.heading}>Who are you doing this with?</Text>
        <Text style={styles.sub}>Add your first child — you can add more later.</Text>

        <Text style={styles.label}>Child's name</Text>
        <TextInput style={styles.input} placeholder="What do they like to be called?"
          placeholderTextColor={Colors.gray200} value={childName} onChangeText={t => { setChildName(t); setError(''); }}
          autoCapitalize="words" />

        <Text style={styles.label}>Their age</Text>
        <View style={styles.ageGrid}>
          {AGE_BANDS.map(b => (
            <Pressable key={b.key} style={[styles.ageCard, ageBand === b.key && styles.ageCardSelected]}
              onPress={() => { setAgeBand(b.key); setError(''); }}>
              <Text style={[styles.ageNum, ageBand === b.key && styles.ageNumSelected]}>{b.label}</Text>
              <Text style={[styles.ageSub, ageBand === b.key && styles.ageSubSelected]}>{b.sub}</Text>
            </Pressable>
          ))}
        </View>

        {error ? <Text style={styles.err}>{error}</Text> : null}

        <Pressable style={styles.primary} onPress={handleContinue}>
          <Text style={styles.primaryText}>Continue →</Text>
        </Pressable>
        <Pressable onPress={() => nav.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.mist },
  inner: { padding: Spacing.xxxl, paddingTop: Spacing.xl },
  heading: { fontFamily: Typography.serif, fontSize: 24, color: Colors.void, marginBottom: Spacing.sm, lineHeight: 30 },
  sub: { fontFamily: Typography.sansLight, fontSize: 14, color: Colors.dusk, marginBottom: Spacing.xxxl, lineHeight: 20 },
  label: { fontFamily: Typography.sansMedium, fontSize: 11, color: Colors.gray600, letterSpacing: 0.8, marginBottom: Spacing.xs, textTransform: 'uppercase' },
  input: { backgroundColor: Colors.white, borderRadius: Radius.md, borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)', paddingHorizontal: Spacing.lg, paddingVertical: 12, fontSize: 15, fontFamily: Typography.sans, color: Colors.void, marginBottom: Spacing.xl },
  ageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.xl },
  ageCard: { borderWidth: 1.5, borderColor: 'rgba(0,0,0,0.1)', borderRadius: Radius.md, padding: Spacing.md, alignItems: 'center', minWidth: 80, backgroundColor: Colors.white },
  ageCardSelected: { borderColor: Colors.sonder, backgroundColor: Colors.reverie },
  ageNum: { fontFamily: Typography.serif, fontSize: 20, color: Colors.void },
  ageNumSelected: { color: Colors.sonder },
  ageSub: { fontFamily: Typography.sansLight, fontSize: 10, color: Colors.dusk, marginTop: 2 },
  ageSubSelected: { color: Colors.sonder },
  err: { fontFamily: Typography.sansLight, fontSize: 12, color: Colors.error, marginBottom: Spacing.md },
  primary: { backgroundColor: Colors.void, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center', marginBottom: Spacing.lg },
  primaryText: { fontFamily: Typography.sansMedium, fontSize: 15, color: '#EDE8FC' },
  back: { fontFamily: Typography.sans, fontSize: 13, color: Colors.dusk, textAlign: 'center' },
});
