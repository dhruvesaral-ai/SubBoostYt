import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useState } from 'react';
import {
  Button,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useCampaigns } from '../campaigns';
import type { TabParamList } from '../components/bottom-tabs';
import { colors, screenStyles } from '../theme';

const packs = [
  { points: 100, rupees: 49 },
  { points: 250, rupees: 99 },
  { points: 600, rupees: 199 },
  { points: 1500, rupees: 449 },
];

const formatNumber = (amount: number) => amount.toLocaleString('en-IN');
const formatPrice = (rupees: number) => `₹${formatNumber(rupees)}`;

export default function WalletScreen({
  navigation,
}: BottomTabScreenProps<TabParamList, 'Wallet'>) {
  const { campaigns, ready, storageError } = useCampaigns();
  const earned = campaigns.filter(campaign => campaign.claimed);
  const [selectedPack, setSelectedPack] = useState(packs[0]);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={screenStyles.title}>
        Wallet
      </Text>
      <View style={screenStyles.panel}>
        <Text style={screenStyles.subtitle}>
          {formatNumber(earned.length * 2)} preview points
        </Text>
        <Text style={screenStyles.body}>
          Preview earning on the creator discovery feed.
        </Text>
        <Button
          title="Explore Shorts"
          color={colors.red}
          onPress={() => navigation.navigate('Home')}
        />
      </View>
      <Text accessibilityRole="header" style={styles.heading}>
        Buy points
      </Text>

      <View accessibilityRole="radiogroup" style={styles.packs}>
        {packs.map(pack => {
          const selected = selectedPack === pack;

          return (
            <Pressable
              key={pack.points}
              accessibilityRole="radio"
              accessibilityLabel={`${formatNumber(
                pack.points,
              )} points for ${formatNumber(pack.rupees)} rupees`}
              accessibilityState={{ checked: selected }}
              onPress={() => setSelectedPack(pack)}
              style={({ pressed }) => [
                styles.pack,
                selected && styles.selectedPack,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.radio, selected && styles.selectedRadio]}>
                {selected && <View style={styles.radioDot} />}
              </View>
              <Text style={styles.quantity}>
                {formatNumber(pack.points)} points
              </Text>
              <Text style={styles.price}>{formatPrice(pack.rupees)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.notice}>
        Checkout is unavailable. Selected pack:{' '}
        {formatPrice(selectedPack.rupees)}.
      </Text>
      <Text accessibilityRole="header" style={styles.heading}>
        Transaction history
      </Text>
      <View style={screenStyles.panel}>
        {storageError ? (
          <Text style={screenStyles.error}>
            Could not load preview transactions.
          </Text>
        ) : !ready || earned.length === 0 ? (
          <Text style={screenStyles.body}>
            {ready ? 'No transactions yet.' : 'Loading transactions…'}
          </Text>
        ) : (
          earned.map(campaign => (
            <View key={campaign.videoId} style={styles.transaction}>
              <Text style={screenStyles.body}>Short {campaign.videoId}</Text>
              <Text style={styles.price}>+2 points</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 16,
  },
  heading: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
  },
  packs: { gap: 10 },
  pack: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  selectedPack: { borderColor: colors.red },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedRadio: { borderColor: colors.red },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.red,
  },
  quantity: {
    flex: 1,
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
  },
  price: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  transaction: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  notice: {
    marginTop: 12,
    color: colors.muted,
    fontSize: 14,
    textAlign: 'center',
  },
  pressed: { opacity: 0.75 },
});
