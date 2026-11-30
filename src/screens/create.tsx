import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useState } from 'react';
import {
  Button,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  coinsPerSubscriber,
  getShortId,
  subscriberOptions,
  useCampaigns,
} from '../campaigns';
import type { TabParamList } from '../components/bottom-tabs';
import { colors, screenStyles } from '../theme';

export default function CreateScreen({
  navigation,
}: BottomTabScreenProps<TabParamList, 'Create'>) {
  const { campaigns, ready, storageError, addCampaign } = useCampaigns();
  const [url, setUrl] = useState('');
  const [goal, setGoal] = useState(subscriberOptions[0]);
  const [expanded, setExpanded] = useState(false);
  const [startPaused, setStartPaused] = useState(false);
  const [error, setError] = useState('');

  function submit() {
    const videoId = getShortId(url);
    if (!videoId) {
      setError('Enter a link to a YouTube Short.');
      return;
    }
    if (campaigns.some(campaign => campaign.videoId === videoId)) {
      setError('This Short is already in your campaigns.');
      return;
    }

    addCampaign(videoId, goal, startPaused);
    setStartPaused(false);
    setUrl('');
    setExpanded(false);
    setError('');
    navigation.navigate('Campaigns');
  }

  return (
    <ScrollView
      contentContainerStyle={screenStyles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text accessibilityRole="header" style={screenStyles.title}>
        Create campaign
      </Text>
      <Text style={styles.label}>YouTube Shorts URL</Text>
      <TextInput
        accessibilityLabel="YouTube Shorts URL"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        placeholder="https://www.youtube.com/shorts/…"
        placeholderTextColor={colors.muted}
        style={styles.field}
        value={url}
        onChangeText={value => {
          setUrl(value);
          setError('');
        }}
      />
      <Text style={styles.label}>Subscriber goal</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Subscriber goal, ${goal} subscribers`}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded(current => !current)}
        style={[styles.field, styles.rate]}
      >
        <Text style={styles.label}>{goal} subscribers</Text>
        <Text style={styles.amount}>{expanded ? '▴' : '▾'}</Text>
      </Pressable>
      {expanded &&
        subscriberOptions.map(option => (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: goal === option }}
            onPress={() => {
              setGoal(option);
              setExpanded(false);
            }}
            style={styles.field}
          >
            <Text style={goal === option ? styles.amount : styles.label}>
              {option} subscribers
            </Text>
          </Pressable>
        ))}
      <View style={screenStyles.panel}>
        <Text style={screenStyles.subtitle}>Estimated budget</Text>
        <Text style={styles.amount}>{goal * coinsPerSubscriber} points</Text>
        <Text style={screenStyles.body}>
          {coinsPerSubscriber} points per subscriber
        </Text>
      </View>
      <View style={styles.rate}>
        <Text style={styles.label}>Start paused</Text>
        <Switch
          accessibilityLabel="Start paused"
          value={startPaused}
          onValueChange={setStartPaused}
        />
      </View>
      {!!error && (
        <Text accessibilityRole="alert" style={styles.amount}>
          {error}
        </Text>
      )}
      {storageError && (
        <Text accessibilityRole="alert" style={styles.amount}>
          Campaign storage is unavailable.
        </Text>
      )}
      <Button
        title="Add campaign"
        color={colors.red}
        disabled={!ready}
        onPress={submit}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rate: {
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: { color: colors.text, fontSize: 16 },
  amount: { color: colors.red, fontSize: 16, fontWeight: '700' },
  field: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    color: colors.text,
  },
});
