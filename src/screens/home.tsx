import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  FlatList,
  Image,
  NativeModules,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CampaignFeed from '../components/campaign-feed';
import {
  getConnectedYouTubeChannel,
  searchYouTubeChannels,
  subscribeToYouTubeChannel,
  type YouTubeChannel,
} from '../services/youtube';
import { colors } from '../theme';

export default function HomeScreen() {
  const [channels, setChannels] = useState<YouTubeChannel[]>([]);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string>();
  const [request, setRequest] = useState<{ username: string }>();
  const [connection, setConnection] = useState<{
    channel: YouTubeChannel;
    token: string;
  }>();
  const [subscribedIds, setSubscribedIds] = useState<string[]>([]);
  const [subscribingId, setSubscribingId] = useState<string>();
  const [subscriptionError, setSubscriptionError] = useState<string>();
  const [connecting, setConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<string>();

  useEffect(() => {
    if (!request) {
      return;
    }

    const { username: submittedUsername } = request;
    const controller = new AbortController();

    async function load() {
      try {
        const result = await searchYouTubeChannels(
          submittedUsername,
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setChannels(result);
        }
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error ? cause.message : 'Could not load channels.',
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [request]);

  const query = username.trim();
  const canSearch = query !== '' && query !== '@' && !/\s/.test(query);

  function loadUsername(value: string) {
    if (value !== request?.username) {
      setChannels([]);
    }
    setLoading(true);
    setError(undefined);
    setRequest({ username: value });
  }

  function search() {
    if (canSearch) {
      loadUsername(query);
    }
  }

  function refresh() {
    if (request && !loading) {
      loadUsername(request.username);
    }
  }

  async function connectYouTube() {
    const auth: { authorize(): Promise<string | null> } | undefined =
      NativeModules.YouTubeAuth;
    if (!auth) {
      setConnectionError(
        'Rebuild the Android app to enable YouTube connection.',
      );
      return;
    }

    setConnecting(true);
    setConnectionError(undefined);
    try {
      const token = await auth.authorize();
      if (token) {
        const channel = await getConnectedYouTubeChannel(token);
        setConnection({ channel, token });
      }
    } catch (cause) {
      setConnectionError(
        cause instanceof Error ? cause.message : 'Could not connect YouTube.',
      );
    } finally {
      setConnecting(false);
    }
  }

  async function subscribe(channel: YouTubeChannel) {
    if (
      !connection ||
      subscribingId ||
      channel.id === connection.channel.id ||
      subscribedIds.includes(channel.id)
    ) {
      return;
    }

    setSubscribingId(channel.id);
    setSubscriptionError(undefined);
    try {
      const result = await subscribeToYouTubeChannel(
        channel.id,
        connection.token,
      );
      if (result === 'expired') {
        setConnection(undefined);
        setSubscribedIds([]);
        setConnectionError(
          'Your YouTube session expired. Connect YouTube again.',
        );
      } else {
        setSubscribedIds(ids => [...ids, channel.id]);
      }
    } catch (cause) {
      setSubscriptionError(
        cause instanceof Error ? cause.message : 'Could not subscribe.',
      );
    } finally {
      setSubscribingId(undefined);
    }
  }

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.screen}>
      <Text
        accessibilityRole="header"
        style={[styles.heading, styles.foreground]}
      >
        YouTube channels
      </Text>
      {Platform.OS === 'android' && (
        <View style={styles.message}>
          {connection ? (
            <Text accessibilityLiveRegion="polite" style={styles.foreground}>
              Connected as {connection.channel.snippet.title}
            </Text>
          ) : (
            <Button
              color={colors.red}
              title={connecting ? 'Connecting…' : 'Connect YouTube'}
              disabled={connecting}
              onPress={connectYouTube}
            />
          )}
          {connectionError && (
            <Text accessibilityRole="alert" style={styles.alert}>
              {connectionError}
            </Text>
          )}
        </View>
      )}
      <View style={styles.search}>
        <TextInput
          accessibilityLabel="YouTube username or handle"
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={setUsername}
          onSubmitEditing={search}
          placeholder="Username or @handle"
          placeholderTextColor={colors.muted}
          selectionColor={colors.red}
          returnKeyType="search"
          style={[styles.input, styles.foreground]}
          value={username}
        />
        <Button
          color={colors.red}
          title="Search"
          onPress={search}
          disabled={!canSearch}
        />
      </View>
      {error && (
        <View style={styles.message}>
          <Text accessibilityRole="alert" style={styles.alert}>
            {error}
          </Text>
          <Button color={colors.red} title="Retry" onPress={refresh} />
        </View>
      )}
      {subscriptionError && (
        <Text accessibilityRole="alert" style={[styles.message, styles.alert]}>
          {subscriptionError}
        </Text>
      )}
      <FlatList
        contentContainerStyle={styles.list}
        data={channels}
        ListHeaderComponent={CampaignFeed}
        keyboardShouldPersistTaps="handled"
        keyExtractor={channel => channel.id}
        onRefresh={request ? refresh : undefined}
        refreshing={loading && channels.length > 0}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator
              accessibilityLabel="Loading channels"
              color={colors.red}
            />
          ) : error || !request ? undefined : (
            <Text style={styles.secondary}>No channels found.</Text>
          )
        }
        renderItem={({ item }) => {
          const thumbnail = item.snippet.thumbnails?.default?.url;
          const subscribers = item.statistics?.subscriberCount;
          const subscribed = subscribedIds.includes(item.id);

          return (
            <View style={styles.row}>
              {thumbnail && (
                <Image source={{ uri: thumbnail }} style={styles.thumbnail} />
              )}
              <View style={styles.details}>
                <Text style={[styles.title, styles.foreground]}>
                  {item.snippet.title}
                </Text>
                {subscribers != null &&
                  !item.statistics?.hiddenSubscriberCount && (
                    <Text style={styles.secondary}>
                      {Number(subscribers).toLocaleString()} subscribers
                    </Text>
                  )}
              </View>
              {connection && item.id !== connection.channel.id && (
                <Button
                  color={colors.red}
                  accessibilityLabel={`${
                    subscribed ? 'Subscribed to' : 'Subscribe to'
                  } ${item.snippet.title}`}
                  title={
                    subscribed
                      ? 'Subscribed'
                      : subscribingId === item.id
                      ? 'Subscribing…'
                      : 'Subscribe'
                  }
                  disabled={subscribed || subscribingId !== undefined}
                  onPress={() => subscribe(item)}
                />
              )}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  foreground: { color: colors.text },
  secondary: { color: colors.muted },
  alert: { color: colors.red },
  heading: { fontSize: 28, fontWeight: '700', margin: 20 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: 10,
  },
  list: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 16 },
  message: { paddingHorizontal: 20, marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  thumbnail: { width: 52, height: 52, borderRadius: 26 },
  details: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600' },
});
