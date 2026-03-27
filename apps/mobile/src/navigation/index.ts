import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { Colors, Typography } from '../utils/theme';

import { SplashScreen } from '../screens/onboarding/SplashScreen';
import { RegisterScreen } from '../screens/onboarding/RegisterScreen';
import { PdLevelScreen } from '../screens/onboarding/PdLevelScreen';
import { AddChildScreen } from '../screens/onboarding/AddChildScreen';
import { PaceScreen } from '../screens/onboarding/PaceScreen';

import { HomeScreen } from '../screens/main/HomeScreen';
import { WonderScreen } from '../screens/main/WonderScreen';
import { BeneathScreen } from '../screens/main/BeneathScreen';
import { BookScreen } from '../screens/main/BookScreen';
import { MoreScreen } from '../screens/main/MoreScreen';

const OBStack = createNativeStackNavigator();
export function OnboardingNavigator() {
  return (
    <OBStack.Navigator screenOptions={{ headerShown: false }}>
      <OBStack.Screen name="Splash" component={SplashScreen} />
      <OBStack.Screen name="Register" component={RegisterScreen} />
      <OBStack.Screen name="PdLevel" component={PdLevelScreen} />
      <OBStack.Screen name="AddChild" component={AddChildScreen} />
      <OBStack.Screen name="Pace" component={PaceScreen} />
    </OBStack.Navigator>
  );
}

const Tab = createBottomTabNavigator();
export function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: 18, color: focused ? Colors.void : Colors.dusk }}>
            {{ Home: '⌂', Wonder: '◎', Beneath: '∿', Book: '▣', More: '···' }[route.name]}
          </Text>
        ),
        tabBarLabel: ({ focused }) => (
          <Text style={{
            fontSize: 10,
            fontFamily: Typography.sansMedium,
            letterSpacing: 0.5,
            color: focused ? Colors.void : Colors.dusk,
            marginBottom: 4,
          }}>
            {route.name.toLowerCase()}
          </Text>
        ),
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopWidth: 0.5,
          borderTopColor: 'rgba(0,0,0,0.08)',
          paddingTop: 8,
          height: 60,
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Wonder" component={WonderScreen} />
      <Tab.Screen name="Beneath" component={BeneathScreen} />
      <Tab.Screen name="Book" component={BookScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}
