import { useEffect } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { Colors, Typography, Spacing, Radius, common } from '../../utils/theme';
import { SonderMark } from '../../components/SonderMark';

export function HomeScreen() {
  const nav = useNavigation<any>();
  const { user } = useAuthStore();

  const { data: profilesData, isLoading } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => api.get('/profiles').then(r => r.data),
  });
  const profiles = profilesData?.profiles || [];
  const wonderChild = profiles.find((p: any) => p.track === 'wonder');

  const { data: nextData } = useQuery({
    queryKey: ['next-lesson', wonderChild?.id],
    queryFn: () => api.get(`/lessons/next/${wonderChild.id}`).then(r => r.data),
    enabled: !!wonderChild,
  });
  const nextLesson = nextData?.lesson;

  if (isLoading) {
    return <SafeAreaView style={[common.screen, common.center]}><ActivityIndicator color={Colors.sonder} /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={common.screen}>
      <View style={styles.header}>
        <View style={common.row}>
          <SonderMark size={28} />
          <Text style={styles.wordmark}>Sonder</Text>
        </View>
        <View style={common.row}>
          <Pressable style={{ padding: Spacing.sm }} onPress={() => nav.navigate('Notifications')}>
            <Text style={{ fontSize: 18 }}>🔔</Text>
          </Pressable>
          <Pressable style={{ padding: Spacing.sm }} onPress={() => nav.navigate('Settings')}>
            <Text style={{ fontSize: 18 }}>⚙️</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={common.sectionLabel}>Your family</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.profilesRow}>
          {profiles.map((p: any) => (
            <Pressable key={p.id} style={styles.profileCard}
              onPress={() => nav.navigate(p.track === 'wonder' ? 'Wonder' : 'Beneath', { childId: p.id })}>
              <View style={[styles.avatar, { backgroundColor: p.track === 'wonder' ? '#FBF0D8' : Colors.void }]}>
                <Text style={[styles.avatarText, { color: p.track === 'wonder' ? Colors.ember : '#AFA9EC' }]}>
                  {p.name[0]}
                </Text>
              </View>
              <Text style={styles.profileName}>{p.name}</Text>
              <Text style={styles.profileTrack}>{p.track === 'wonder' ? 'Wonder' : 'Beneath'}</Text>
              <View style={styles.bar}>
                <View style={[styles.barFill, { width: `${Math.min((p.lessons_complete / 48) * 100, 100)}%`, backgroundColor: p.track === 'wonder' ? Colors.ember : Colors.sonder }]} />
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {nextLesson && (
          <>
            <Text style={[common.sectionLabel, { marginTop: Spacing.xl }]}>Today's invitation</Text>
            <Pressable style={styles.todayCard} onPress={() => nav.navigate('Lesson', { lessonId: nextLesson.id, childId: wonderChild?.id })}>
              <SonderMark size={52} variant="ember" />
              <View style={{ flex: 1 }}>
                <Text style={styles.todayTitle}>{nextLesson.title}</Text>
                <Text style={styles.todayMeta}>{wonderChild?.name} · {nextLesson.world_name} · {nextLesson.duration_mins} min</Text>
                <Pressable style={styles.todayBtn} onPress={() => nav.navigate('Lesson', { lessonId: nextLesson.id, childId: wonderChild?.id })}>
                  <Text style={styles.todayBtnText}>Begin →</Text>
                </Pressable>
              </View>
            </Pressable>
          </>
        )}

        <View style={styles.parallelCard}>
          <Text style={styles.parallelEye}>The parallel — for you</Text>
          <Text style={styles.parallelTitle}>Growing alongside your child is the whole point.</Text>
          <Text style={styles.parallelBody}>Every lesson your child does has a mirrored module for you at adult depth.</Text>
          <Pressable onPress={() => nav.navigate('Parallel')}>
            <Text style={styles.parallelLink}>Open The Parallel →</Text>
          </Pressable>
        </View>

        <View style={{ height: Spacing.xxxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.lg },
  wordmark: { fontFamily: Typography.serif, fontSize: 24, color: Colors.void, letterSpacing: -0.75, marginLeft: Spacing.sm },
  scroll: { flex: 1, paddingHorizontal: Spacing.lg },
  profilesRow: { marginHorizontal: -Spacing.lg, paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  profileCard: { backgroundColor: Colors.white, borderRadius: Radius.lg, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.1)', padding: Spacing.md, marginRight: Spacing.sm, width: 130 },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  avatarText: { fontFamily: Typography.serif, fontSize: 16 },
  profileName: { fontFamily: Typography.sansMedium, fontSize: 13, color: Colors.void, marginBottom: 2 },
  profileTrack: { fontFamily: Typography.sansLight, fontSize: 11, color: Colors.dusk },
  bar: { marginTop: Spacing.sm, height: 3, backgroundColor: Colors.gray100, borderRadius: 2, overflow: 'hidden' },
  barFill: { height: 3, borderRadius: 2 },
  todayCard: { backgroundColor: Colors.mist, borderRadius: Radius.lg, borderWidth: 0.5, borderColor: 'rgba(83,74,183,0.2)', padding: Spacing.lg, flexDirection: 'row', gap: Spacing.lg, marginBottom: Spacing.md },
  todayTitle: { fontFamily: Typography.serif, fontSize: 18, color: Colors.void, marginBottom: 3, lineHeight: 24 },
  todayMeta: { fontFamily: Typography.sansLight, fontSize: 12, color: Colors.dusk },
  todayBtn: { marginTop: Spacing.md, backgroundColor: Colors.void, borderRadius: Radius.full, paddingVertical: 7, paddingHorizontal: Spacing.lg, alignSelf: 'flex-start' },
  todayBtnText: { fontFamily: Typography.sansMedium, fontSize: 12, color: '#EDE8FC' },
  parallelCard: { backgroundColor: Colors.night, borderRadius: Radius.lg, padding: Spacing.xl, marginBottom: Spacing.md },
  parallelEye: { fontFamily: Typography.sansMedium, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase', color: Colors.sonder, marginBottom: 4 },
  parallelTitle: { fontFamily: Typography.serif, fontSize: 17, color: '#EDE8FC', marginBottom: Spacing.sm, lineHeight: 24 },
  parallelBody: { fontFamily: Typography.sansLight, fontSize: 13, color: Colors.dusk, lineHeight: 20, marginBottom: Spacing.md },
  parallelLink: { fontFamily: Typography.sansMedium, fontSize: 13, color: '#AFA9EC' },
});
