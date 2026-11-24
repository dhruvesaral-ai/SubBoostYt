import { YOUTUBE_API_KEY } from '../../config';

export type YouTubeChannel = {
  id: string;
  snippet: {
    title: string;
    thumbnails?: { default?: { url: string } };
  };
  statistics?: {
    subscriberCount?: string;
    hiddenSubscriberCount?: boolean;
  };
};

async function findChannels(
  filter: 'forHandle' | 'forUsername',
  username: string,
  key: string,
  signal: AbortSignal,
): Promise<YouTubeChannel[]> {
  const url =
    'https://www.googleapis.com/youtube/v3/channels' +
    `?part=snippet,statistics&${filter}=${encodeURIComponent(username)}`;
  const response = await fetch(url, {
    headers: { 'X-Goog-Api-Key': key },
    signal,
  });

  if (response.status === 404) {
    return [];
  }
  if (!response.ok) {
    throw new Error(`YouTube returned an error (HTTP ${response.status}).`);
  }

  const result: { items?: YouTubeChannel[] } = await response.json();
  return result.items ?? [];
}

export async function searchYouTubeChannels(
  username: string,
  signal: AbortSignal,
): Promise<YouTubeChannel[]> {
  const key = YOUTUBE_API_KEY.trim();
  if (!key) {
    throw new Error('Set the YouTube API key in config.ts.');
  }

  const channels = await findChannels('forHandle', username, key, signal);
  if (channels.length > 0 || username.startsWith('@') || signal.aborted) {
    return channels;
  }

  return findChannels('forUsername', username, key, signal);
}

export async function getConnectedYouTubeChannel(
  accessToken: string,
): Promise<YouTubeChannel> {
  const response = await fetch(
    'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  if (!response.ok) {
    throw new Error(
      `Could not verify your YouTube channel (HTTP ${response.status}).`,
    );
  }

  const result: { items?: YouTubeChannel[] } = await response.json();
  const channel = result.items?.[0];
  if (!channel) {
    throw new Error('No YouTube channel was found for this Google account.');
  }
  return channel;
}

export async function subscribeToYouTubeChannel(
  channelId: string,
  accessToken: string,
): Promise<'subscribed' | 'expired'> {
  const response = await fetch(
    'https://www.googleapis.com/youtube/v3/subscriptions?part=snippet',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        snippet: { resourceId: { kind: 'youtube#channel', channelId } },
      }),
    },
  );

  if (response.ok) {
    return 'subscribed';
  }
  if (response.status === 401) {
    return 'expired';
  }

  const result = await response.json().catch(() => null);
  if (
    result?.error?.errors?.some(
      (entry: { reason?: string }) => entry.reason === 'subscriptionDuplicate',
    )
  ) {
    return 'subscribed';
  }

  throw new Error(
    result?.error?.message ??
      `Could not subscribe to this channel (HTTP ${response.status}).`,
  );
}
