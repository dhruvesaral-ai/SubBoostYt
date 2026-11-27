/**
 * @format
 */

import React from 'react';
import { Button, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import HomeScreen from '../src/screens/home';
import ProfileScreen from '../src/screens/profile';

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
    renderer.root.findByType(HomeScreen).props.navigation.navigate('Profile');
  });

  const profile = renderer.root.findByType(ProfileScreen);
  await ReactTestRenderer.act(async () => {
    profile
      .findByType(TextInput)
      .props.onChangeText(
        'https://www.youtube.com/shorts/AbZH7XWDW_k?si=example',
      );
  });
  const dropdown = profile
    .findAllByProps({
      accessibilityLabel: 'Subscriber goal, 10 subscribers',
    })
    .find(button => typeof button.props.onPress === 'function')!;
  await ReactTestRenderer.act(async () => dropdown.props.onPress());
  const secondOption = profile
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
  expect(
    renderer.root
      .findAllByType(Text)
      .some(
        label => label.props.children?.join?.('') === 'Subscriber goal: 25',
      ),
  ).toBe(true);
  await ReactTestRenderer.act(async () =>
    findButton('Increase 2 points').props.onPress(),
  );
  expect(findButton('2 points added').props.disabled).toBe(true);
  expect(
    renderer.root.findAllByProps({ accessibilityLabel: '2 points' }).length,
  ).toBeGreaterThan(0);

  await ReactTestRenderer.act(async () => renderer.unmount());
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  expect(findButton('2 points added').props.disabled).toBe(true);
  await ReactTestRenderer.act(async () => renderer.unmount());
});
