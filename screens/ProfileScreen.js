import { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, ActivityIndicator, Alert, Image } from 'react-native';
import { auth, db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) {
      Alert.alert('Error', 'User not found');
      return;
    }

    const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
      if (docSnap.exists()) {
        setProfile(docSnap.data());
      } else {
        Alert.alert('Error', 'No user profile found.');
      }
      setLoading(false);
    }, (error) => {
      Alert.alert('Error', error.message);
      setLoading(false);
    });

    return () => unsubscribe(); // cleanup
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigation.replace('Login');
  };

  if (loading) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>User Profile</Text>
      
      <Text>Email: {profile?.email}</Text>
      <Text>Joined: {new Date(profile?.createdAt?.seconds * 1000).toDateString()}</Text>

      {profile?.photoURL && (
        <Image
          source={{ uri: profile.photoURL }}
          style={{ width: 120, height: 120, borderRadius: 60, marginBottom: 20 }}
        />
      )}

      <Button title="Edit Profile" onPress={() => navigation.navigate('EditProfile')} />
      <Button title="Logout" onPress={handleLogout} color="red" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, flex: 1 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 }
});
