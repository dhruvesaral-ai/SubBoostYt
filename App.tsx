import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import BottomTabs from './src/components/bottom-tabs';
import Header from './src/components/header';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <Header points={0} />
      <BottomTabs />
    </SafeAreaProvider>
  );
}
