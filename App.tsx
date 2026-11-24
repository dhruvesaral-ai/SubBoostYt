import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import BottomTabs from './src/components/bottom-tabs';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <BottomTabs />
    </SafeAreaProvider>
  );
}
