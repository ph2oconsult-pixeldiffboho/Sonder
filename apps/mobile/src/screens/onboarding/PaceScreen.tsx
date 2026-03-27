import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, SafeAreaView, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Colors, Typography, Spacing, Radius } from '../../utils/theme';
import { StepDots } from '../../components/StepDots';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';

const PACE_OPTIONS = ['Daily (5 min)', '3× a week', 'Weekly', 'Our own pace'];
const STYLE_OPTIONS = ['Guided path', 'Free explore', 'Mix of both'];

export function PaceScreen() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { register } = useAuthStore();
  const [pace, setPace] = useState('3× a week');
  const [style, setStyle] = useState('Guided path');
  const [loading, setLoading] = useState(false);

  const { name, email, password, pd_level, child_name, age_band } = route.params || {};

  const handleEnter = async () => {
    setLoading(true);
    try {
      // Register the user
      await register({ name, email, password, pd_level });
      // Create the child profile (api client now has the token from register)
      await api.post('/profiles', { name: child_name, age_band });
      // Update pace settings
      await api.patch('/auth/settings', {
        pace_setting: pace === 'Daily (5 min)' ? 'daily' : pace === '3× a week' ? '3x_week' : pace === 'Weekly' ? 'weekly' : 'own_pace',
        journey_style: style === 'Guided path' ? 'guided' : style === 'Free explore' ? 'free' : 'mix',
      }).catch(() => {}); // Non-critical, ignore if fails
      // Auth store now has user set — NavigationContainer will switch to MainNavigator
    } catch (err: any) {
      const msg = err?.response?.data?.error || 'Something went wrong. Please try again.';
      Alert.alert('Could not create account', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.inner}>
        <StepDots total={5} current={4} />
        <Text style={styles.heading}>How would you like to learn together?</Text>
        <Text style={styles.sub}>You can change this any time. There's no wrong pace.</Text>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Learning rhythm</Text>
          <View style={styles.chips}>
            {PACE_OPTIONS.map(o => (
              <Pressable key={o} style={[styles.chip, pace === o && styles.chipOn]} onPress={() => setPace(o)}>
                <Text style={[styles.chipText, pace === o && styles.chipTextOn]}>{o}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.cardLabel}>Journey style</Text>
          <View style={styles.chips}>
            {STYLE_OPTIONS.map(o => (
              <Pressable key={o} style={[styles.chip, style === o && styles.chipOn]} onPress={() => setStyle(o)}>
                <Text style={[styles.chipText, style === o && styles.chipTextOn]}>{o}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.quoteBox}>
          <Text style={styles.quoteText}>Whenever you're ready.</Text>
          <Text style={styles.quoteSub}>There's no rush. The most important conversations happen in their own time.</Text>
        </View>

        <Pressable style={[styles.primary, loading && styles.primaryDisabled]} onPress={handleEnter} disabled={loading}>
          {loading ? <ActivityIndicator color="#EDE8FC" /> : <Text style={styles.primaryText}>Enter Sonder →</Text>}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.mist },
  inner: { padding: Spacing.xxxl, paddingTop: Spacing.xl },
  heading: { fontFamily: Typography.serif, fontSize: 24, color: Colors.void, marginBottom: Spacing.sm, lineHeight: 30 },
  sub: { fontFamily: Typography.sansLight, fontSize: 14, color: Colors.dusk, marginBottom: Spacing.xxl, lineHeight: 20 },
  card: { backgroundColor: Colors.white, borderRadius: Radius.lg, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.1)', padding: Spacing.lg, marginBottom: Spacing.lg },
  cardLabel: { fontFamily: Typography.sansMedium, fontSize: 13, color: Colors.void, marginBottom: Spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  chip: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: Radius.full, borderWidth: 1, borderColor: 'rgba(0,0,0,0.12)', backgroundColor: Colors.mist },
  chipOn: { backgroundColor: Colors.void, borderColor: Colors.void },
  chipText: { fontFamily: Typography.sans, fontSize: 13, color: Colors.gray600 },
  chipTextOn: { fontFamily: Typography.sansMedium, color: '#EDE8FC' },
  quoteBox: { backgroundColor: Colors.night, borderRadius: Radius.lg, padding: Spacing.xl, marginBottom: Spacing.xl, alignItems: 'center' },
  quoteText: { fontFamily: Typography.serif, fontSize: 16, color: '#EDE8FC', marginBottom: Spacing.sm },
  quoteSub: { fontFamily: Typography.sansLight, fontSize: 13, color: Colors.dusk, textAlign: 'center', lineHeight: 19 },
  primary: { backgroundColor: Colors.void, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center' },
  primaryDisabled: { opacity: 0.6 },
  primaryText: { fontFamily: Typography.sansMedium, fontSize: 15, color: '#EDE8FC' },
});
