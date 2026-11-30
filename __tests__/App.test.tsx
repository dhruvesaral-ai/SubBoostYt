/**
 * @format
 */

import React from 'react';
import { Button, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import HomeScreen from '../src/screens/home';
import CampaignsScreen from '../src/screens/campaigns';
import WalletScreen from '../src/screens/wallet';
import ProfileScreen from '../src/screens/profile';
import CreateScreen from '../src/screens/create';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

jest.mock('@react-native-async-storage/async-storage', () => {
  const data = new Map<string, string>();
  return {
    createAsyncStorage: () => ({
      getItem: async (key: string) => data.get(key) ?? null,
      setItem: async (key: string, value: string) => {
        data.set(key, value);
      },
    }),
  };
});

jest.mock('react-native-youtube-bridge', () => ({
  useYouTubePlayer: jest.fn((videoId: string) => videoId),
  YoutubeView: () => null,
}));

test('renders correctly', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(async () => renderer.unmount());
});

test('adds a Short campaign and restores its claimed points after restart', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  const findButton = (title: string) =>
    renderer.root
      .findAllByType(Button)
      .find(button => button.props.title === title)!;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(async () => {
    renderer.root.findByType(HomeScreen).props.navigation.navigate('Create');
  });

  const create = renderer.root.findByType(CreateScreen);
  await ReactTestRenderer.act(async () => {
    create
      .findByType(TextInput)
      .props.onChangeText(
        'https://www.youtube.com/shorts/AbZH7XWDW_k?si=example',
      );
  });
  const dropdown = create
    .findAllByProps({
      accessibilityLabel: 'Subscriber goal, 10 subscribers',
    })
    .find(button => typeof button.props.onPress === 'function')!;
  await ReactTestRenderer.act(async () => dropdown.props.onPress());
  const secondOption = create
    .findAllByProps({ accessibilityRole: 'radio' })
    .find(
      button =>
        typeof button.props.onPress === 'function' &&
        button
          .findAllByType(Text)
          .some(label => label.props.children.join?.('') === '25 subscribers'),
    )!;
  await ReactTestRenderer.act(async () => secondOption.props.onPress());
  await ReactTestRenderer.act(async () =>
    findButton('Add campaign').props.onPress(),
  );
  expect(renderer.root.findByType(CampaignsScreen)).toBeTruthy();
  await ReactTestRenderer.act(async () =>
    findButton('Pause campaign').props.onPress(),
  );
  await ReactTestRenderer.act(async () => {
    renderer.root.findByType(HomeScreen).props.navigation.navigate('Home');
  });
  expect(findButton('Preview 2 points')).toBeUndefined();

  await ReactTestRenderer.act(async () => {
    renderer.root.findByType(HomeScreen).props.navigation.navigate('Campaigns');
  });
  const pausedFilter = renderer.root
    .findByType(CampaignsScreen)
    .findAllByProps({ accessibilityRole: 'button' })
    .find(
      node =>
        typeof node.props.onPress === 'function' &&
        node
          .findAllByType(Text)
          .some(label => label.props.children === 'Paused'),
    )!;
  await ReactTestRenderer.act(async () => pausedFilter.props.onPress());
  await ReactTestRenderer.act(async () =>
    findButton('Resume campaign').props.onPress(),
  );
  await ReactTestRenderer.act(async () => {
    renderer.root.findByType(HomeScreen).props.navigation.navigate('Home');
  });
  expect(
    renderer.root
      .findAllByType(Text)
      .some(
        label => label.props.children?.join?.('') === 'Subscriber goal: 25',
      ),
  ).toBe(true);
  await ReactTestRenderer.act(async () =>
    findButton('Preview 2 points').props.onPress(),
  );
  expect(findButton('2 preview points added').props.disabled).toBe(true);
  expect(
    renderer.root.findAllByProps({ accessibilityLabel: '2 points' }).length,
  ).toBeGreaterThan(0);

  await ReactTestRenderer.act(async () => renderer.unmount());
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  expect(findButton('2 preview points added').props.disabled).toBe(true);
  await ReactTestRenderer.act(async () => {
    renderer.root.findByType(HomeScreen).props.navigation.navigate('Wallet');
  });
  expect(
    renderer.root
      .findByType(WalletScreen)
      .findAllByType(Text)
      .some(label => label.props.children?.join?.('') === '2 preview points'),
  ).toBe(true);
  await ReactTestRenderer.act(async () => {
    renderer.root.findByType(HomeScreen).props.navigation.navigate('Profile');
  });
  expect(renderer.root.findByType(ProfileScreen)).toBeTruthy();
  expect(findButton('Sign in with Google')).toBeDefined();
  expect(findButton('Connect YouTube')).toBeUndefined();
  await ReactTestRenderer.act(async () => renderer.unmount());
});
