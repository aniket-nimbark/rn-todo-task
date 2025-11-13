/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

// Mock react-native-safe-area-context FIRST (before Wrapper uses it)
jest.mock('react-native-safe-area-context', () => {
  const {View} = require('react-native');
  const ReactLib = require('react');
  const SafeAreaViewMock = ({children, style, ...props}: any) => {
    return ReactLib.createElement(View, {style, ...props}, children);
  };
  const SafeAreaProviderMock = ({children, ...props}: any) => {
    return ReactLib.createElement(View, {...props}, children);
  };
  return {
    SafeAreaView: SafeAreaViewMock,
    SafeAreaProvider: SafeAreaProviderMock,
    Edges: {},
  };
});

// Mock the API
jest.mock('../src/services/api', () => ({
  todoApi: {
    getTodos: jest.fn().mockResolvedValue([]),
    createTodo: jest.fn(),
    updateTodo: jest.fn(),
  },
}));

// Mock Wrapper component
jest.mock('../src/components/Wrapper', () => {
  const {View} = require('react-native');
  const ReactLib = require('react');
  const WrapperMock = ({children, style, ...props}: any) => {
    return ReactLib.createElement(View, {style, ...props}, children);
  };
  return {
    __esModule: true,
    default: WrapperMock,
  };
});

// Mock Alert
jest.spyOn(require('react-native'), 'Alert').mockImplementation(() => {});

test('renders correctly', async () => {
  await ReactTestRenderer.act(async () => {
    ReactTestRenderer.create(<App />);
    // Wait for async operations
    await new Promise(resolve => setImmediate(resolve));
  });
});
