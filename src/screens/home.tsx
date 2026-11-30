import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { ScrollView, Text } from 'react-native';

import CampaignFeed from '../components/campaign-feed';
import type { TabParamList } from '../components/bottom-tabs';
import { screenStyles } from '../theme';

export default function HomeScreen(
  _props: BottomTabScreenProps<TabParamList, 'Home'>,
) {
  return (
    <ScrollView contentContainerStyle={screenStyles.content}>
      <Text accessibilityRole="header" style={screenStyles.title}>
        Discover creators
      </Text>
      <CampaignFeed />
    </ScrollView>
  );
}
