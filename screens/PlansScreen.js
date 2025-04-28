import { View, Text, FlatList, StyleSheet } from 'react-native';

const plans = [
  { id: '1', title: 'Beginner Workout Plan' },
  { id: '2', title: 'Low-Carb Meal Plan' },
  { id: '3', title: 'Mental Wellness Routine' }
];

export default function PlansScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Health Plans</Text>
      <FlatList
        data={plans}
        renderItem={({ item }) => <Text style={styles.plan}>{item.title}</Text>}
        keyExtractor={item => item.id}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  plan: { padding: 15, backgroundColor: '#ddd', borderRadius: 8, marginBottom: 10 }
});
