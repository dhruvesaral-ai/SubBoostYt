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
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  getConnectedYouTubeChannel,
  searchYouTubeChannels,
  type YouTubeChannel,
} from '../services/youtube';

export default function HomeScreen() {
  const [channels, setChannels] = useState<YouTubeChannel[]>([]);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string>();
  const [request, setRequest] = useState<{ username: string }>();
  const [connectedChannel, setConnectedChannel] = useState<YouTubeChannel>();
  const [connecting, setConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<string>();
  const dark = useColorScheme() === 'dark';
  const foreground = { color: dark ? '#fafafa' : '#191919' };
  const secondary = { color: dark ? '#b9b9b9' : '#5c5c5c' };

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
        setConnectedChannel(await getConnectedYouTubeChannel(token));
      }
    } catch (cause) {
      setConnectionError(
        cause instanceof Error ? cause.message : 'Could not connect YouTube.',
      );
    } finally {
      setConnecting(false);
    }
  }

  return (
    <SafeAreaView
      style={[
        styles.screen,
        dark ? styles.darkBackground : styles.lightBackground,
      ]}
    >
      <Text accessibilityRole="header" style={[styles.heading, foreground]}>
        YouTube channels
      </Text>
      {Platform.OS === 'android' && (
        <View style={styles.message}>
          {connectedChannel ? (
            <Text accessibilityLiveRegion="polite" style={foreground}>
              Connected as {connectedChannel.snippet.title}
            </Text>
          ) : (
            <Button
              title={connecting ? 'Connecting…' : 'Connect YouTube'}
              disabled={connecting}
              onPress={connectYouTube}
            />
          )}
          {connectionError && (
            <Text accessibilityRole="alert" style={foreground}>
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
          placeholderTextColor={secondary.color}
          returnKeyType="search"
          style={[styles.input, foreground]}
          value={username}
        />
        <Button title="Search" onPress={search} disabled={!canSearch} />
      </View>
      {error && (
        <View style={styles.message}>
          <Text accessibilityRole="alert" style={foreground}>
            {error}
          </Text>
          <Button title="Retry" onPress={refresh} />
        </View>
      )}
      <FlatList
        contentContainerStyle={styles.list}
        data={channels}
        keyboardShouldPersistTaps="handled"
        keyExtractor={channel => channel.id}
        onRefresh={request ? refresh : undefined}
        refreshing={loading && channels.length > 0}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator accessibilityLabel="Loading channels" />
          ) : error || !request ? undefined : (
            <Text style={secondary}>No channels found.</Text>
          )
        }
        renderItem={({ item }) => {
          const thumbnail = item.snippet.thumbnails?.default?.url;
          const subscribers = item.statistics?.subscriberCount;

          return (
            <View style={styles.row}>
              {thumbnail && (
                <Image source={{ uri: thumbnail }} style={styles.thumbnail} />
              )}
              <View style={styles.details}>
                <Text style={[styles.title, foreground]}>
                  {item.snippet.title}
                </Text>
                {subscribers != null &&
                  !item.statistics?.hiddenSubscriberCount && (
                    <Text style={secondary}>
                      {Number(subscribers).toLocaleString()} subscribers
                    </Text>
                  )}
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  darkBackground: { backgroundColor: '#151515' },
  lightBackground: { backgroundColor: '#fff' },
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
    borderColor: '#777',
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
