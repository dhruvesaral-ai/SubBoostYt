import {
  createBottomTabNavigator,
  type BottomTabNavigationOptions,
} from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';

import { CampaignProvider, useCampaigns } from '../campaigns';
import HomeScreen from '../screens/home';
import CampaignsScreen from '../screens/campaigns';
import CreateScreen from '../screens/create';
import WalletScreen from '../screens/wallet';
import ProfileScreen from '../screens/profile';
import { colors } from '../theme';
import Header from './header';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.red,
    background: colors.white,
    card: colors.white,
    text: colors.text,
    border: colors.border,
    notification: colors.red,
  },
};

const tabIcons = {
  Home: 'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z',
  Campaigns: 'M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7',
  Create: 'M12 5v14M5 12h14',
  Wallet: 'M3 6h17v13H3z M3 6l13-3v3 M20 10h-6v5h6',
  Profile:
    'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2z',
};

type TabName = keyof typeof tabIcons;

export type TabParamList = Record<TabName, undefined>;

const Tab = createBottomTabNavigator<TabParamList>();

function TabHeader() {
  const { campaigns } = useCampaigns();
  const points = campaigns.filter(campaign => campaign.claimed).length * 2;
  return <Header points={points} />;
}

const getTabOptions = ({
  route,
}: {
  route: { name: TabName };
}): BottomTabNavigationOptions => ({
  header: () => <TabHeader />,
  tabBarActiveTintColor: colors.red,
  tabBarInactiveTintColor: colors.muted,
  tabBarIcon: ({ color, size }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={tabIcons[route.name]}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  ),
});

export default function BottomTabs() {
  return (
    <CampaignProvider>
      <NavigationContainer theme={theme}>
        <Tab.Navigator
          initialRouteName="Home"
          backBehavior="history"
          screenOptions={getTabOptions}
        >
          <Tab.Screen name="Home" component={HomeScreen} />
          <Tab.Screen name="Campaigns" component={CampaignsScreen} />
          <Tab.Screen name="Create" component={CreateScreen} />
          <Tab.Screen name="Wallet" component={WalletScreen} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </CampaignProvider>
  );
}
