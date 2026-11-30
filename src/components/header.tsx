import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '../theme';

const logo = require('../assets/icon.png');

type HeaderProps = {
  points: number;
} & ({ title: string; onBack: () => void } | { title?: never; onBack?: never });

export default function Header({ points, title, onBack }: HeaderProps) {
  const count = points.toLocaleString();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.header}>
      <View style={styles.row}>
        {onBack ? (
          <View style={styles.side}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={onBack}
              style={styles.back}
            >
              <Svg width={24} height={24} viewBox="0 0 24 24">
                <Path
                  d="M19 12H5m7-7-7 7 7 7"
                  fill="none"
                  stroke={colors.red}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </Pressable>
          </View>
        ) : (
          <Image
            accessible
            accessibilityLabel="SubBoostYt"
            source={logo}
            resizeMode="contain"
            style={styles.logo}
          />
        )}
        {title && (
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
        )}
        <View style={title ? [styles.side, styles.trailing] : styles.trailing}>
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
              <Path d="m12 8.5 2.5 3.5-2.5 3.5-2.5-3.5z" fill="#805500" />
            </Svg>
            <Text style={styles.count}>{count} Points</Text>
          </View>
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
  side: { flex: 1 },
  trailing: { alignItems: 'flex-end', flexShrink: 1 },
  back: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    maxWidth: '40%',
    textAlign: 'center',
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  points: {
    maxWidth: '100%',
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
