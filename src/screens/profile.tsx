import { useTheme } from '@react-navigation/native';
import { StyleSheet, Text } from 'react-native';

export default function ProfileScreen() {
  const { colors } = useTheme();

  return (
    <Text style={[styles.message, { color: colors.text }]}>
      No profile details available.
    </Text>
  );
}

const styles = StyleSheet.create({
  message: { margin: 20 },
});
