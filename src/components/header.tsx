import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '../theme';

const logo = require('../assets/icon.png');

type HeaderProps = {
  points: number;
};

export default function Header({ points }: HeaderProps) {
  const count = points.toLocaleString();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.header}>
      <View style={styles.row}>
        <Image
          accessible
          accessibilityLabel="SubBoostYt"
          source={logo}
          resizeMode="contain"
          style={styles.logo}
        />
        <View
          accessible
          accessibilityLabel={`${count} points`}
          style={styles.points}
        >
          <Svg width={21} height={21} viewBox="0 0 24 24">
            <Circle cx={12} cy={12} r={10} fill="#FFCC33" />
            <Circle
              cx={12}
              cy={12}
              r={7}
              fill="none"
              stroke="#805500"
              strokeWidth={1.2}
            />
            <Path
              d="m12 8.5 2.5 3.5-2.5 3.5-2.5-3.5z"
              fill="#805500"
            />
          </Svg>
          <Text style={styles.count}>{count} Coins</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.white,
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    minHeight: 60,
    paddingHorizontal: 20,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  logo: { width: 48, height: 48 },
  points: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  count: {
    flexShrink: 1,
    color: colors.red,
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
