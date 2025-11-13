import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {todoApi, Todo} from '../services/api';
import {colors} from '../helpers';
import Wrapper from '../components/Wrapper';

type TabType = 'incomplete' | 'completed';

const TodoList: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('incomplete');

  // Fetch todos on component mount
  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      setLoading(true);
      const fetchedTodos = await todoApi.getTodos();
      setTodos(fetchedTodos);
    } catch (error) {
      Alert.alert('Error', 'Failed to load todos. Please try again.');
      console.error('Error loading todos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTodo = async () => {
    const trimmedText = inputText.trim();
    if (!trimmedText) {
      Alert.alert('Error', 'Please enter a todo item');
      return;
    }

    try {
      setAdding(true);
      const newTodo = await todoApi.createTodo(trimmedText);
      setTodos(prevTodos => [...prevTodos, newTodo]);
      setInputText('');
    } catch (error) {
      Alert.alert('Error', 'Failed to add todo. Please try again.');
      console.error('Error adding todo:', error);
    } finally {
      setAdding(false);
    }
  };

  const handleToggleTodo = async (id: number, currentCompleted: boolean) => {
    const newStatus = !currentCompleted;
    const action = newStatus ? 'complete' : 'mark as incomplete';

    Alert.alert(
      'Confirm Action',
      `Are you sure you want to ${action} this Task?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              const updatedTodo = await todoApi.updateTodo(id, newStatus);
              setTodos(prevTodos =>
                prevTodos.map(todo => (todo.id === id ? updatedTodo : todo)),
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to update todo. Please try again.');
              console.error('Error updating todo:', error);
              loadTodos();
            }
          },
        },
      ],
    );
  };

  const handleDeleteTodo = async (id: number) => {
    try {
      Alert.alert(
        'Confirm Action',
        'Are you sure you want to delete this Task?',
        [
          {text: 'Cancel', style: 'cancel'},
          {
            text: 'Confirm',
            onPress: async () => {
              try {
                await todoApi.deleteTodo(id);
                setTodos(prevTodos => prevTodos.filter(item => item.id !== id));
              } catch (error) {
                Alert.alert(
                  'Error',
                  'Failed to delete todo. Please try again.',
                );
                console.error('Error updating todo:', error);
                loadTodos();
              }
            },
          },
        ],
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to Delete todo. Please try again.');
    }
  };

  const renderTodoItem = ({item}: {item: Todo}) => (
    <View style={styles.todoItem}>
      <TouchableOpacity
        style={styles.checkboxContainer}
        onPress={() => handleToggleTodo(item.id, item.completed)}
        activeOpacity={0.7}>
        <View
          style={[styles.checkbox, item.completed && styles.checkboxChecked]}>
          {item.completed && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </TouchableOpacity>
      <Text
        style={[styles.todoText, item.completed && styles.todoTextCompleted]}>
        {item.text}
      </Text>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteTodo(item?.id)}
        activeOpacity={0.7}>
        <Text style={styles.deleteIcon}>×</Text>
      </TouchableOpacity>
    </View>
  );

  // Filter todos based on active tab
  const filteredTodos = todos.filter(todo => {
    if (activeTab === 'incomplete') {
      return !todo.completed;
    }
    return todo.completed;
  });

  const incompleteCount = todos.filter(todo => !todo.completed).length;
  const completedCount = todos.filter(todo => todo.completed).length;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading todos...</Text>
      </View>
    );
  }

  return (
    <Wrapper style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Todo List</Text>
        <Text style={styles.subtitle}>
          {todos.length} {todos.length === 1 ? 'item' : 'items'} total
        </Text>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Add a new todo..."
          placeholderTextColor={colors.lightGray}
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={handleAddTodo}
          returnKeyType="done"
        />
        <TouchableOpacity
          style={[styles.addButton, adding && styles.addButtonDisabled]}
          onPress={handleAddTodo}
          disabled={adding}
          activeOpacity={0.7}>
          {adding ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Text style={styles.addButtonText}>Add</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'incomplete' && styles.tabActive]}
          onPress={() => setActiveTab('incomplete')}
          activeOpacity={0.7}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'incomplete' && styles.tabTextActive,
            ]}>
            Incomplete ({incompleteCount})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'completed' && styles.tabActive]}
          onPress={() => setActiveTab('completed')}
          activeOpacity={0.7}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'completed' && styles.tabTextActive,
            ]}>
            Completed ({completedCount})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredTodos}
        renderItem={renderTodoItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {activeTab === 'incomplete'
                ? 'No incomplete todos!'
                : 'No completed todos!'}
            </Text>
            <Text style={styles.emptySubtext}>
              {activeTab === 'incomplete'
                ? 'Add a new todo to get started'
                : 'Complete some todos to see them here'}
            </Text>
          </View>
        }
      />
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: colors.darkGrey,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.lightBlack,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: colors.darkGrey,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 12,
  },
  input: {
    flex: 1,
    height: 50,
    backgroundColor: colors.gray,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.lightBlack,
    borderWidth: 1,
    borderColor: colors.lightGrey,
  },
  addButton: {
    height: 50,
    paddingHorizontal: 24,
    backgroundColor: colors.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 80,
  },
  addButtonDisabled: {
    opacity: 0.6,
  },
  addButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: colors.gray,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: colors.white,
    shadowColor: colors.black,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.darkGrey,
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  listContainer: {
    paddingBottom: 20,
  },
  todoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.lightGrey,
    shadowColor: colors.black,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  checkboxContainer: {
    marginRight: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
  },
  checkmark: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  todoText: {
    flex: 1,
    fontSize: 16,
    color: colors.lightBlack,
  },
  todoTextCompleted: {
    textDecorationLine: 'line-through',
    color: colors.darkGrey,
    opacity: 0.6,
  },
  deleteButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  deleteIcon: {
    fontSize: 28,
    color: colors.red,
    fontWeight: 'bold',
    lineHeight: 28,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.darkGrey,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.lightGray,
  },
});

export default TodoList;
