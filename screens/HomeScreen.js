import { View, Text, Button, StyleSheet, ActivityIndicator, Modal, Pressable } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useState } from 'react';

export default function HomeScreen({ navigation }) {
  const { theme, themePreference, setPreference } = useTheme();
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const goToDashboard = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigation.navigate('Dashboard');
    }, 1000);
  };

  const handleThemeChange = async (selectedTheme) => {
    await setPreference(selectedTheme);
    setModalVisible(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.bg }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Welcome to AI Health App 🩺
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.text} style={{ marginBottom: 20 }} />
      ) : (
        <Button title="Go to Dashboard" onPress={goToDashboard} />
      )}

      <Text style={[styles.subtitle, { color: theme.colors.text, marginTop: 30 }]}>
        Current Theme: {themePreference}
      </Text>

      <Button title="Change Theme" onPress={() => setModalVisible(true)} />

      {/* THEME SELECTION MODAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: theme.colors.card }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              Select Theme
            </Text>

            <Pressable style={styles.modalButton} onPress={() => handleThemeChange('light')}>
              <Text style={styles.modalButtonText}>🌞 Light Mode</Text>
            </Pressable>

            <Pressable style={styles.modalButton} onPress={() => handleThemeChange('dark')}>
              <Text style={styles.modalButtonText}>🌙 Dark Mode</Text>
            </Pressable>

            <Pressable style={styles.modalButton} onPress={() => handleThemeChange('auto')}>
              <Text style={styles.modalButtonText}>⚙️ Auto (System)</Text>
            </Pressable>

            <Button title="Cancel" color="red" onPress={() => setModalVisible(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  subtitle: { fontSize: 18, marginTop: 20 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContainer: {
    width: '80%',
    padding: 20,
    borderRadius: 10,
    elevation: 5
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center'
  },
  modalButton: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc'
  },
  modalButtonText: {
    fontSize: 18,
    textAlign: 'center'
  }
});
