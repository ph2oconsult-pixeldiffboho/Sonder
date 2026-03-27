import { View, StyleSheet } from 'react-native';
import { Colors, Radius } from '../utils/theme';

export function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <View style={styles.row}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={[styles.dot, i === current ? styles.active : styles.inactive]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 5, justifyContent: 'center', marginBottom: 28 },
  dot: { height: 6, borderRadius: Radius.full },
  inactive: { width: 6, backgroundColor: Colors.reverie },
  active: { width: 18, backgroundColor: Colors.sonder },
});
