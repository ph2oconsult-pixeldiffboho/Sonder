import { View, Text, SafeAreaView } from 'react-native';
import { Colors, Typography, common } from '../../utils/theme';

// These are stubs — full screens built in the next session
function Stub({ name }: { name: string }) {
  return (
    <SafeAreaView style={common.screen}>
      <View style={[common.flex1, common.center]}>
        <Text style={{ fontFamily: Typography.serif, fontSize: 28, color: Colors.void, marginBottom: 8 }}>{name}</Text>
        <Text style={{ fontFamily: Typography.sansLight, fontSize: 14, color: Colors.dusk }}>Coming in next session</Text>
      </View>
    </SafeAreaView>
  );
}

export function WonderScreen() { return <Stub name="Wonder" />; }
export function BeneathScreen() { return <Stub name="Beneath" />; }
export function BookScreen() { return <Stub name="The book" />; }
export function MoreScreen() { return <Stub name="More" />; }
