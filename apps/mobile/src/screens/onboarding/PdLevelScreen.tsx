import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Colors, Typography, Spacing, Radius } from '../../utils/theme';
import { StepDots } from '../../components/StepDots';

const OPTIONS = [
  { key: 'daily', label: 'It\'s a daily practice' },
  { key: 'occasional', label: 'I dip in and out' },
  { key: 'curious', label: 'Curious, just starting' },
  { key: 'for_child', label: 'I found this for my child, honestly' },
  { key: 'figuring_out', label: 'Figuring it out as I go' },
];

export function PdLevelScreen() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <StepDots total={5} current={2} />
        <Text style={styles.heading}>Your relationship with personal development?</Text>
        <Text style={styles.sub}>This calibrates your parallel track — the adult version of what your child learns.</Text>
        <View style={styles.chips}>
          {OPTIONS.map(opt => (
            <Pressable key={opt.key} style={[styles.chip, selected === opt.key && styles.chipSelected]}
              onPress={() => setSelected(opt.key)}>
              <Text style={[styles.chipText, selected === opt.key && styles.chipTextSelected]}>{opt.label}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={[styles.primary, !selected && styles.primaryDisabled]}
          onPress={() => selected && nav.navigate('AddChild', { ...route.params, pd_level: selected })}
          disabled={!selected}>
          <Text style={styles.primaryText}>Continue →</Text>
        </Pressable>
        <Pressable onPress={() => nav.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.mist },
  inner: { flex: 1, padding: Spacing.xxxl, paddingTop: Spacing.xl },
  heading: { fontFamily: Typography.serif, fontSize: 24, color: Colors.void, marginBottom: Spacing.sm, lineHeight: 30 },
  sub: { fontFamily: Typography.sansLight, fontSize: 14, color: Colors.dusk, marginBottom: Spacing.xxxl, lineHeight: 20 },
  chips: { gap: Spacing.sm, marginBottom: Spacing.xxxl },
  chip: { paddingVertical: 12, paddingHorizontal: Spacing.xl, borderRadius: Radius.full, borderWidth: 1.5, borderColor: 'rgba(0,0,0,0.12)', backgroundColor: Colors.white },
  chipSelected: { backgroundColor: Colors.reverie, borderColor: Colors.sonder },
  chipText: { fontFamily: Typography.sans, fontSize: 14, color: Colors.gray600 },
  chipTextSelected: { fontFamily: Typography.sansMedium, color: Colors.sonder },
  primary: { backgroundColor: Colors.void, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center', marginBottom: Spacing.lg },
  primaryDisabled: { opacity: 0.4 },
  primaryText: { fontFamily: Typography.sansMedium, fontSize: 15, color: '#EDE8FC' },
  back: { fontFamily: Typography.sans, fontSize: 13, color: Colors.dusk, textAlign: 'center' },
});
