// Jest setup for React Native testing
jest.mock('expo-router', () => ({
  NativeTabs: ({ children }) => {
    const React = require('react');
    return React.createElement('div', { 'data-testid': 'native-tabs' }, children);
  },
  Icon: ({ sf }) => {
    const React = require('react');
    return React.createElement('div', { 'data-testid': `icon-${sf}` }, sf);
  },
  Label: ({ children }) => {
    const React = require('react');
    return React.createElement('span', { 'data-testid': 'label' }, children);
  },
}));

// Mock React Native components
jest.mock('react-native', () => ({
  View: ({ children }) => {
    const React = require('react');
    return React.createElement('div', {}, children);
  },
  Text: ({ children }) => {
    const React = require('react');
    return React.createElement('span', {}, children);
  },
  Pressable: ({ children, onPress }) => {
    const React = require('react');
    return React.createElement('button', { onClick: onPress }, children);
  },
  ScrollView: ({ children }) => {
    const React = require('react');
    return React.createElement('div', {}, children);
  },
  ActivityIndicator: () => {
    const React = require('react');
    return React.createElement('div', { 'data-testid': 'activity-indicator' });
  },
}));
