import { StyleSheet } from 'react-native';

export const colors = {
  red: '#CC1026',
  white: '#FFFFFF',
  text: '#21191A',
  muted: '#62585A',
  border: '#EAD7DA',
  inputBorder: '#A8757D',
};

export const screenStyles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    padding: 20,
    gap: 16,
  },
  title: { color: colors.text, fontSize: 30, fontWeight: '700' },
  subtitle: { color: colors.text, fontSize: 19, fontWeight: '700' },
  body: { color: colors.muted, fontSize: 16, lineHeight: 23 },
  error: { color: colors.red, fontSize: 16 },
  panel: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
});
