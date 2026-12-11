import { useState, useEffect } from 'react';
import { View, TextInput, FlatList, Text, StyleSheet, Button, KeyboardAvoidingView, Platform, Animated } from 'react-native';
import { useTheme } from './context/ThemeContext';
import { auth, db } from '../firebase'; // Make sure you have Firebase connected
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';

// Public app configuration: the service must keep its AI provider key on the server.
const configuredEndpoint = process.env.EXPO_PUBLIC_CHAT_ENDPOINT ?? '';
const CHAT_ENDPOINT = /^https:\/\/[A-Za-z0-9.-]+(?::\d+)?(?:\/[^\s]*)?$/.test(configuredEndpoint)
  ? configuredEndpoint
  : '';

export default function ChatbotScreen() {
  const { theme } = useTheme();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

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
    const user = auth.currentUser;
    const userText = input.trim();
    if (!user || !userText || loading || !CHAT_ENDPOINT) return;
    setStatus('');
    setLoading(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const idToken = await user.getIdToken();
      const response = await fetch(CHAT_ENDPOINT, {
        method: 'POST',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ message: userText }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Chat service unavailable');
      const result = await response.json();
      const reply = typeof result.reply === 'string' ? result.reply.trim() : '';
      if (!reply || auth.currentUser?.uid !== user.uid) return;
      setInput('');
      await saveMessage(userText, 'user');
      await saveMessage(reply, 'bot');
    } catch {
      setStatus('Chat is unavailable right now.');
    } finally {
      clearTimeout(timeout);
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

      {!CHAT_ENDPOINT && <Text>Chat is unavailable until a secure chat service is configured.</Text>}
      {!!status && <Text>{status}</Text>}
      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.text }]}
          value={input}
          maxLength={2000}
          editable={!!CHAT_ENDPOINT && !loading}
          onChangeText={setInput}
          placeholder="Ask me anything..."
          placeholderTextColor={theme.colors.text}
          onSubmitEditing={sendMessage}
        />
        <Button title="Send" onPress={sendMessage} disabled={!CHAT_ENDPOINT || loading} />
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
