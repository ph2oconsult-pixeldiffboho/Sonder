import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors, Typography, Spacing, Radius } from '../../utils/theme';
import { SonderMark } from '../../components/SonderMark';

export function SplashScreen() {
  const nav = useNavigation<any>();
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <SonderMark size={72} variant="light" />
        <Text style={styles.wordmark}>Sonder</Text>
        <Text style={styles.definition}>
          n. the realisation that every person{'\n'}you pass has a life as vivid{'\n'}and complex as your own.
        </Text>
        <View style={styles.box}>
          <Text style={styles.boxText}>
            This is what we're teaching your children.{'\n\n'}
            Most adults were never taught it either.{'\n\n'}
            Sonder is a personal development journey for your whole family — where you grow alongside your child.
          </Text>
        </View>
        <Pressable style={styles.primary} onPress={() => nav.navigate('Register')}>
          <Text style={styles.primaryText}>Begin our journey →</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={() => nav.navigate('Login')}>
          <Text style={styles.secondaryText}>I already have an account</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.void },
  inner: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.xxxl },
  wordmark: { fontFamily: Typography.serif, fontSize: 48, color: '#EDE8FC', letterSpacing: -2, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  definition: { fontFamily: Typography.serif, fontSize: 14, color: Colors.dusk, textAlign: 'center', lineHeight: 22, marginBottom: Spacing.xxxl },
  box: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: Radius.lg, padding: Spacing.xl, marginBottom: Spacing.xxxl },
  boxText: { fontFamily: Typography.sansLight, fontSize: 14, color: '#C8B8F0', textAlign: 'center', lineHeight: 22 },
  primary: { width: '100%', backgroundColor: Colors.sonder, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center', marginBottom: Spacing.md },
  primaryText: { fontFamily: Typography.sansMedium, fontSize: 15, color: '#EDE8FC' },
  secondary: { width: '100%', borderRadius: Radius.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', paddingVertical: 13, alignItems: 'center' },
  secondaryText: { fontFamily: Typography.sans, fontSize: 14, color: Colors.dusk },
});
