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
import { useCampaigns, type CampaignStatus } from '../campaigns';
import type { TabParamList } from '../components/bottom-tabs';
import { colors, screenStyles } from '../theme';

const filters = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'paused', label: 'Paused' },
] as const;

export default function CampaignsScreen({
  navigation,
}: BottomTabScreenProps<TabParamList, 'Campaigns'>) {
  const { campaigns, ready, storageError, setCampaignPaused } = useCampaigns();
  const [filter, setFilter] = useState<CampaignStatus>('active');
  const visible = campaigns.filter(
    campaign => (campaign.status ?? 'active') === filter,
  );

  return (
    <ScrollView contentContainerStyle={screenStyles.content}>
      <Text accessibilityRole="header" style={screenStyles.title}>
        Campaigns
      </Text>
      <View style={styles.filters}>
        {filters.map(({ value, label }) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === value }}
            onPress={() => setFilter(value)}
            style={({ pressed }) => [
              styles.filter,
              filter === value && styles.selected,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={filter === value ? styles.selectedText : screenStyles.body}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
      {storageError ? (
        <Text accessibilityRole="alert" style={screenStyles.error}>
          Campaign storage is unavailable.
        </Text>
      ) : !ready ? (
        <Text style={screenStyles.body}>Loading campaigns…</Text>
      ) : visible.length === 0 ? (
        <View style={screenStyles.panel}>
          <Text style={screenStyles.subtitle}>No {filter} campaigns</Text>
          {filter === 'active' && (
            <Button
              color={colors.red}
              title="Create campaign"
              onPress={() => navigation.navigate('Create')}
            />
          )}
        </View>
      ) : (
        visible.map(campaign => (
          <View key={campaign.videoId} style={screenStyles.panel}>
            <Text style={screenStyles.subtitle}>Short {campaign.videoId}</Text>
            <Text style={screenStyles.body}>
              Subscriber goal: {campaign.subscriberGoal}
            </Text>
            {filter !== 'completed' && (
              <Button
                color={colors.red}
                title={
                  filter === 'paused' ? 'Resume campaign' : 'Pause campaign'
                }
                onPress={() =>
                  setCampaignPaused(campaign.videoId, filter !== 'paused')
                }
              />
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filter: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.75 },
  selected: { backgroundColor: colors.red, borderColor: colors.red },
  selectedText: { color: colors.white, fontSize: 16, fontWeight: '600' },
});
