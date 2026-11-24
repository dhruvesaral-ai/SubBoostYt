import { useTheme } from '@react-navigation/native';
import { StyleSheet, Text } from 'react-native';

export default function PlansScreen() {
  const { colors } = useTheme();

  return (
    <Text style={[styles.message, { color: colors.text }]}>
      No plans available.
    </Text>
  );
}

const styles = StyleSheet.create({
  message: { margin: 20 },
});
