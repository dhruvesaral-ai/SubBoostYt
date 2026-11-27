import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors } from '../theme';

const packs = [
  { coins: 100, rupees: 49 },
  { coins: 250, rupees: 99 },
  { coins: 600, rupees: 199 },
  { coins: 1500, rupees: 449 },
];

const formatNumber = (amount: number) => amount.toLocaleString('en-IN');
const formatPrice = (rupees: number) => `₹${formatNumber(rupees)}`;

export default function PlansScreen() {
  const [selectedPack, setSelectedPack] = useState(packs[0]);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={styles.heading}>
        Choose a coin pack
      </Text>

      <View accessibilityRole="radiogroup" style={styles.packs}>
        {packs.map(pack => {
          const selected = selectedPack === pack;

          return (
            <Pressable
              key={pack.coins}
              accessibilityRole="radio"
              accessibilityLabel={`${formatNumber(
                pack.coins,
              )} coins for ${formatNumber(pack.rupees)} rupees`}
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
                {formatNumber(pack.coins)} coins
              </Text>
              <Text style={styles.price}>{formatPrice(pack.rupees)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() =>
          Alert.alert(
            'Checkout unavailable',
            'Coin purchases are not available yet.',
          )
        }
        style={({ pressed }) => [styles.buy, pressed && styles.pressed]}
      >
        <Text style={styles.buyText}>
          Buy for {formatPrice(selectedPack.rupees)}
        </Text>
      </Pressable>
      <Text style={styles.notice}>
        Preview prices. Checkout is coming later.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  heading: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 18,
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
  buy: {
    marginTop: 20,
    minHeight: 52,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.red,
  },
  buyText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  notice: {
    marginTop: 12,
    color: colors.muted,
    fontSize: 14,
    textAlign: 'center',
  },
  pressed: { opacity: 0.75 },
});
