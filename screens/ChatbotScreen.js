import { useState, useEffect } from 'react';
import { View, TextInput, FlatList, Text, StyleSheet, Button, KeyboardAvoidingView, Platform, Animated } from 'react-native';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';
import { auth, db } from '../firebase'; // Make sure you have Firebase connected
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';

const OPENAI_API_KEY = 'your-openai-api-key-here'; // <-- put your key here

export default function ChatbotScreen() {
  const { theme } = useTheme();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(
      collection(db, 'users', user.uid, 'chats'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const loadedMessages = [];
      querySnapshot.forEach((doc) => {
        loadedMessages.push({ id: doc.id, ...doc.data() });
      });
      setMessages(loadedMessages);
    });

    return () => unsubscribe();
  }, []);

  const saveMessage = async (text, sender) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      await addDoc(collection(db, 'users', user.uid, 'chats'), {
        text,
        sender,
        timestamp: serverTimestamp(),
      });
    } catch (error) {
      console.error('Failed to save message:', error.message);
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userText = input;
    setInput('');
    setLoading(true);

    await saveMessage(userText, 'user'); // Save user message first

    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: userText }]
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${OPENAI_API_KEY}`
          }
        }
      );

      const aiText = response.data.choices[0].message.content.trim();
      await saveMessage(aiText, 'bot'); // Save AI message
    } catch (error) {
      console.error('Chatbot API Error:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <View
      style={[
        styles.messageBubble,
        {
          alignSelf: item.sender === 'user' ? 'flex-end' : 'flex-start',
          backgroundColor: item.sender === 'user' ? '#007aff' : theme.colors.card,
        },
      ]}
    >
      <Text style={{ color: item.sender === 'user' ? '#fff' : theme.colors.text }}>
        {item.text}
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.colors.bg }]}
    >
      <FlatList
        data={messages}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 10 }}
      />

      {loading && (
        <View style={[styles.messageBubble, { alignSelf: 'flex-start', backgroundColor: theme.colors.card }]}>
          <TypingDots />
        </View>
      )}

      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.text }]}
          value={input}
          onChangeText={setInput}
          placeholder="Ask me anything..."
          placeholderTextColor={theme.colors.text}
          onSubmitEditing={sendMessage}
        />
        <Button title="Send" onPress={sendMessage} />
      </View>
    </KeyboardAvoidingView>
  );
}

// Typing Dots Animation
const TypingDots = () => {
  const dot1 = new Animated.Value(0);
  const dot2 = new Animated.Value(0);
  const dot3 = new Animated.Value(0);

  useEffect(() => {
    const animateDot = (dot, delay) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
        ])
      ).start();
    };

    animateDot(dot1, 0);
    animateDot(dot2, 200);
    animateDot(dot3, 400);
  }, []);

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
      <Animated.Text style={{ opacity: dot1, fontSize: 24 }}>.</Animated.Text>
      <Animated.Text style={{ opacity: dot2, fontSize: 24 }}>.</Animated.Text>
      <Animated.Text style={{ opacity: dot3, fontSize: 24 }}>.</Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  inputContainer: { flexDirection: 'row', padding: 10, borderTopWidth: 1 },
  input: { flex: 1, borderWidth: 1, padding: 10, borderRadius: 10, marginRight: 10 },
  messageBubble: {
    padding: 10,
    borderRadius: 10,
    marginVertical: 5,
    maxWidth: '80%',
  },
});
