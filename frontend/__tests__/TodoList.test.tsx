/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import TodoList from '../src/screens/TodoList';
import {todoApi} from '../src/services/api';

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
    getTodos: jest.fn(),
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

describe('TodoList Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly and calls getTodos on mount', async () => {
    (todoApi.getTodos as jest.Mock).mockResolvedValue([]);

    let component: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      component = ReactTestRenderer.create(<TodoList />);
    });

    // Wait for useEffect and async operations to complete
    await ReactTestRenderer.act(async () => {
      await new Promise(resolve => setImmediate(resolve));
    });

    expect(component).toBeDefined();
    expect(todoApi.getTodos).toHaveBeenCalledTimes(1);

    const tree = component?.toJSON();
    expect(tree).toBeTruthy();
  });

  it('renders correctly with todos', async () => {
    const mockTodos = [
      {id: 1, text: 'Buy groceries', completed: false},
      {id: 2, text: 'Walk the dog', completed: true},
    ];

    (todoApi.getTodos as jest.Mock).mockResolvedValue(mockTodos);

    let component: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      component = ReactTestRenderer.create(<TodoList />);
    });

    // Wait for useEffect and async operations to complete
    await ReactTestRenderer.act(async () => {
      await new Promise(resolve => setImmediate(resolve));
    });

    expect(component).toBeDefined();
    const tree = component?.toJSON();
    expect(tree).toBeTruthy();
  });
});

