import { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, Pressable,
  SafeAreaView, ScrollView, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors, Typography, Spacing, Radius } from '../../utils/theme';
import { StepDots } from '../../components/StepDots';

export function RegisterScreen() {
  const nav = useNavigation<any>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'What shall we call you?';
    if (!email.includes('@')) e.email = 'A valid email, please';
    if (password.length < 8) e.password = 'At least 8 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleContinue = () => {
    if (validate()) nav.navigate('PdLevel', { name, email, password });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        <StepDots total={5} current={1} />
        <Text style={styles.heading}>Tell us about yourself</Text>
        <Text style={styles.sub}>No judgement. We ask so Sonder can meet you exactly where you are.</Text>

        <Text style={styles.label}>Your name</Text>
        <TextInput style={[styles.input, errors.name && styles.inputError]} placeholder="What shall we call you?"
          placeholderTextColor={Colors.gray200} value={name} onChangeText={setName} autoCapitalize="words" />
        {errors.name && <Text style={styles.err}>{errors.name}</Text>}

        <Text style={styles.label}>Email</Text>
        <TextInput style={[styles.input, errors.email && styles.inputError]} placeholder="your@email.com"
          placeholderTextColor={Colors.gray200} value={email} onChangeText={setEmail}
          keyboardType="email-address" autoCapitalize="none" />
        {errors.email && <Text style={styles.err}>{errors.email}</Text>}

        <Text style={styles.label}>Password</Text>
        <TextInput style={[styles.input, errors.password && styles.inputError]} placeholder="At least 8 characters"
          placeholderTextColor={Colors.gray200} value={password} onChangeText={setPassword} secureTextEntry />
        {errors.password && <Text style={styles.err}>{errors.password}</Text>}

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
  heading: { fontFamily: Typography.serif, fontSize: 26, color: Colors.void, marginBottom: Spacing.sm, lineHeight: 32 },
  sub: { fontFamily: Typography.sansLight, fontSize: 14, color: Colors.dusk, marginBottom: Spacing.xxxl, lineHeight: 20 },
  label: { fontFamily: Typography.sansMedium, fontSize: 11, color: Colors.gray600, letterSpacing: 0.8, marginBottom: Spacing.xs, textTransform: 'uppercase' },
  input: { backgroundColor: Colors.white, borderRadius: Radius.md, borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)', paddingHorizontal: Spacing.lg, paddingVertical: 12, fontSize: 15, fontFamily: Typography.sans, color: Colors.void, marginBottom: Spacing.lg },
  inputError: { borderColor: Colors.error },
  err: { fontFamily: Typography.sansLight, fontSize: 12, color: Colors.error, marginTop: -Spacing.md, marginBottom: Spacing.md },
  primary: { backgroundColor: Colors.void, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center', marginTop: Spacing.md, marginBottom: Spacing.lg },
  primaryText: { fontFamily: Typography.sansMedium, fontSize: 15, color: '#EDE8FC' },
  back: { fontFamily: Typography.sans, fontSize: 13, color: Colors.dusk, textAlign: 'center' },
});
