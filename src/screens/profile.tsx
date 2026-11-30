import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  Button,
  Linking,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {
  ApiError,
  apiRequest,
  googleIosClientId,
  googleWebClientId,
  type Session,
  type YouTubeConnection,
} from '../services/api';
import { colors, screenStyles } from '../theme';

export default function ProfileScreen() {
  const [session, setSession] = useState<Session>();
  const [connections, setConnections] = useState<YouTubeConnection[]>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const refreshVersion = useRef(0);

  const refresh = useCallback(async () => {
    if (!session) return;
    const version = ++refreshVersion.current;
    try {
      const result = await apiRequest<{ connections: YouTubeConnection[] }>(
        '/youtube/connections',
        {
          token: session.token,
        },
      );
      if (version === refreshVersion.current)
        setConnections(result.connections);
    } catch (cause) {
      if (version !== refreshVersion.current) return;
      if (cause instanceof ApiError && cause.status === 401) {
        setSession(undefined);
        setConnections(undefined);
      }
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Could not load linked channels.',
      );
    }
  }, [session]);

  useFocusEffect(
    useCallback(() => {
      refresh();
      const subscription = AppState.addEventListener('change', state => {
        if (state === 'active') refresh();
      });
      return () => subscription.remove();
    }, [refresh]),
  );

  useEffect(() => {
    if (!session) setNotice('');
  }, [session]);

  async function run(action: () => Promise<void>, fallback: string) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401 && session) {
        refreshVersion.current++;
        setSession(undefined);
        setConnections(undefined);
      }
      setError(cause instanceof ApiError ? cause.message : fallback);
    } finally {
      setBusy(false);
    }
  }

  function signIn() {
    if (!googleWebClientId || (Platform.OS === 'ios' && !googleIosClientId)) {
      setError('Google sign-in needs to be configured for this build.');
      return;
    }
    run(async () => {
      const { GoogleSignin, isSuccessResponse } = await import(
        '@react-native-google-signin/google-signin'
      );
      GoogleSignin.configure({
        webClientId: googleWebClientId,
        iosClientId: googleIosClientId || undefined,
      });
      if (Platform.OS === 'android') await GoogleSignin.hasPlayServices();
      const result = await GoogleSignin.signIn();
      if (!isSuccessResponse(result)) return;
      const { idToken } = result.data;
      if (!idToken) throw new Error('Missing Google ID token');
      setSession(
        await apiRequest<Session>('/auth/google', {
          method: 'POST',
          body: { idToken },
        }),
      );
    }, 'Google sign-in failed. Please try again.');
  }

  function connectYouTube(token: string) {
    run(async () => {
      const { authorizationUrl } = await apiRequest<{
        authorizationUrl: string;
      }>('/youtube/connect', {
        method: 'POST',
        token,
      });
      await Linking.openURL(authorizationUrl);
      setNotice(
        'After authorizing in your browser, return here to see your channel.',
      );
    }, 'Could not open YouTube authorization.');
  }

  return (
    <ScrollView contentContainerStyle={screenStyles.content}>
      <Text accessibilityRole="header" style={screenStyles.title}>
        Profile
      </Text>
      <View style={screenStyles.panel}>
        <Text accessibilityRole="header" style={screenStyles.subtitle}>
          Google account
        </Text>
        {session ? (
          <Text style={screenStyles.body}>
            {session.user.displayName ?? session.user.email ?? 'Signed in'}
          </Text>
        ) : (
          <>
            <Text style={screenStyles.body}>
              Sign in to link a YouTube channel.
            </Text>
            <Button
              title="Sign in with Google"
              color={colors.red}
              disabled={busy}
              onPress={signIn}
            />
          </>
        )}
      </View>

      <View style={screenStyles.panel}>
        <Text accessibilityRole="header" style={screenStyles.subtitle}>
          YouTube channels
        </Text>
        {session && connections?.length === 0 && (
          <Text style={screenStyles.body}>No linked channels yet.</Text>
        )}
        {session && !connections && !error && (
          <Text style={screenStyles.body}>Loading linked channels…</Text>
        )}
        {session &&
          connections?.map(channel => (
            <View key={channel.id}>
              <Text style={screenStyles.body}>{channel.channelTitle}</Text>
              <Button
                accessibilityLabel={`Disconnect ${channel.channelTitle}`}
                title="Disconnect"
                color={colors.red}
                disabled={busy}
                onPress={() =>
                  Alert.alert('Disconnect channel?', channel.channelTitle, [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Disconnect',
                      style: 'destructive',
                      onPress: () =>
                        run(async () => {
                          await apiRequest(
                            '/youtube/connections/' +
                              encodeURIComponent(channel.id),
                            {
                              method: 'DELETE',
                              token: session.token,
                            },
                          );
                          await refresh();
                        }, 'Could not disconnect the channel.'),
                    },
                  ])
                }
              />
            </View>
          ))}
        {session ? (
          <>
            <Button
              title="Connect YouTube"
              color={colors.red}
              disabled={busy}
              onPress={() => connectYouTube(session.token)}
            />
            <Button
              title="Refresh channels"
              color={colors.red}
              disabled={busy}
              onPress={() => {
                run(refresh, 'Could not refresh channels.');
              }}
            />
          </>
        ) : (
          <Text style={screenStyles.body}>
            Your linked channels will appear here after you sign in.
          </Text>
        )}
      </View>

      {notice ? (
        <Text accessibilityLiveRegion="polite" style={screenStyles.body}>
          {notice}
        </Text>
      ) : null}
      {error ? (
        <Text accessibilityRole="alert" style={screenStyles.error}>
          {error}
        </Text>
      ) : null}

      <View style={screenStyles.panel}>
        <Text accessibilityRole="header" style={screenStyles.subtitle}>
          Settings
        </Text>
        {session ? (
          <Button
            title="Sign out"
            color={colors.red}
            disabled={busy}
            onPress={() =>
              run(async () => {
                await apiRequest('/auth/logout', {
                  method: 'POST',
                  token: session.token,
                });
                refreshVersion.current++;
                setSession(undefined);
                setConnections(undefined);
                const { GoogleSignin } = await import(
                  '@react-native-google-signin/google-signin'
                );
                await GoogleSignin.signOut();
              }, 'Could not complete sign-out.')
            }
          />
        ) : (
          <Text style={screenStyles.body}>
            Account settings are available after sign-in.
          </Text>
        )}
      </View>

      <View style={screenStyles.panel}>
        <Text accessibilityRole="header" style={screenStyles.subtitle}>
          Support
        </Text>
        <Text style={screenStyles.body}>
          If a channel is missing, complete authorization in your browser, then
          tap Refresh channels.
        </Text>
      </View>
    </ScrollView>
  );
}
