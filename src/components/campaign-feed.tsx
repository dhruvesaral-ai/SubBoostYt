import { useIsFocused } from '@react-navigation/native';
import { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { useYouTubePlayer, YoutubeView } from 'react-native-youtube-bridge';

import { useCampaigns, type Campaign } from '../campaigns';
import { colors, screenStyles } from '../theme';

function shuffledIds(ids: string[]) {
  for (let index = ids.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [ids[index], ids[other]] = [ids[other], ids[index]];
  }
  return ids;
}

function ShortPlayer({ videoId }: { videoId: string }) {
  const player = useYouTubePlayer(videoId);
  return <YoutubeView player={player} width="100%" height={360} />;
}

export default function CampaignFeed() {
  const { campaigns, ready, storageError } = useCampaigns();
  const active = campaigns.filter(
    campaign => (campaign.status ?? 'active') === 'active',
  );
  if (storageError) {
    return (
      <Text accessibilityRole="alert" style={screenStyles.error}>
        Campaign storage is unavailable.
      </Text>
    );
  }
  if (!ready || active.length === 0) {
    return (
      <Text style={screenStyles.body}>
        {ready ? 'No active Shorts to discover yet.' : 'Loading Shorts…'}
      </Text>
    );
  }
  const key = active.map(campaign => campaign.videoId).join(',');
  return <ActiveFeed key={key} campaigns={active} />;
}

function ActiveFeed({ campaigns }: { campaigns: Campaign[] }) {
  const { claimPoints } = useCampaigns();
  const ids = campaigns.map(campaign => campaign.videoId);
  const byId = new Map(campaigns.map(campaign => [campaign.videoId, campaign]));
  const focused = useIsFocused();
  const [order, setOrder] = useState(() => shuffledIds([...ids]));

  return (
    <View style={styles.feed}>
      <Button
        title="Shuffle Shorts"
        color={colors.red}
        onPress={() => setOrder(shuffledIds([...ids]))}
      />
      {order
        .map(id => byId.get(id))
        .filter(campaign => campaign !== undefined)
        .map(campaign => (
          <View key={campaign.videoId} style={styles.campaign}>
            <Text style={styles.goal}>
              Subscriber goal: {campaign.subscriberGoal}
            </Text>
            {focused && <ShortPlayer videoId={campaign.videoId} />}
            <Button
              color={colors.red}
              title={
                campaign.claimed ? '2 preview points added' : 'Preview 2 points'
              }
              disabled={campaign.claimed}
              onPress={() => claimPoints(campaign.videoId)}
            />
          </View>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  feed: { gap: 16, marginBottom: 20 },
  campaign: { gap: 10 },
  goal: { color: colors.text, fontSize: 16 },
});
