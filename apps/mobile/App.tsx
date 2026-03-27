import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Fraunces_300Light_Italic, Fraunces_500Medium } from '@expo-google-fonts/fraunces';
import { DMSans_300Light, DMSans_400Regular, DMSans_500Medium } from '@expo-google-fonts/dm-sans';
import { useAuthStore } from './src/store/authStore';
import { OnboardingNavigator, MainNavigator } from './src/navigation';
import { Colors } from './src/utils/theme';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 2 } },
});

export default function App() {
  const { isAuthenticated, isLoading, loadSession } = useAuthStore();
  const [fontsLoaded] = useFonts({
    Fraunces_300Light_Italic, Fraunces_500Medium,
    DMSans_300Light, DMSans_400Regular, DMSans_500Medium,
  });

  useEffect(() => { loadSession(); }, []);

  if (!fontsLoaded || isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.void, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={Colors.reverie} size="large" />
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        {isAuthenticated ? <MainNavigator /> : <OnboardingNavigator />}
      </NavigationContainer>
    </QueryClientProvider>
  );
}
