import { useIsFocused } from '@react-navigation/native';
import { Button, StyleSheet, Text, View } from 'react-native';
import { useYouTubePlayer, YoutubeView } from 'react-native-youtube-bridge';

import { useCampaigns } from '../campaigns';
import { colors } from '../theme';

function ShortPlayer({ videoId }: { videoId: string }) {
  const player = useYouTubePlayer(videoId);
  return <YoutubeView player={player} width="100%" height={360} />;
}

export default function CampaignFeed() {
  const { campaigns, storageError, claimPoints } = useCampaigns();
  const focused = useIsFocused();

  if (!storageError && campaigns.length === 0) return null;

  return (
    <View style={styles.feed}>
      <Text accessibilityRole="header" style={styles.heading}>
        Campaigns
      </Text>
      {storageError && (
        <Text accessibilityRole="alert" style={styles.error}>
          Campaign storage is unavailable.
        </Text>
      )}
      {campaigns.map(campaign => (
        <View key={campaign.videoId} style={styles.campaign}>
          <Text style={styles.goal}>
            Subscriber goal: {campaign.subscriberGoal}
          </Text>
          {focused && <ShortPlayer videoId={campaign.videoId} />}
          <Button
            color={colors.red}
            title={campaign.claimed ? '2 points added' : 'Increase 2 points'}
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
  heading: { color: colors.text, fontSize: 22, fontWeight: '700' },
  campaign: { gap: 10 },
  goal: { color: colors.text, fontSize: 16 },
  error: { color: colors.red },
});
