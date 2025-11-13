/**
 * Todo App
 * React Native + TypeScript
 *
 * @format
 */

import React from 'react';
import TodoList from './src/screens/TodoList';
import { SafeAreaProvider } from 'react-native-safe-area-context';
function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <TodoList />
    </SafeAreaProvider>
  );
}

export default App;
