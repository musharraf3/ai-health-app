import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from 'react-native-paper'; // Install if needed

export default function DashboardScreen() {
  return (
    
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Dashboard</Text>
      <Card style={styles.card}>
        <Card.Title title="BMI Summary" />
        <Card.Content>
          <Text>Height: 5'10"</Text>
          <Text>Weight: 165 lbs</Text>
          <Text>BMI: 23.6 (Normal)</Text>
        </Card.Content>
      </Card>
      <Card style={styles.card}>
        <Card.Title title="Daily Plan" />
        <Card.Content>
          <Text>Walk 5,000 steps</Text>
          <Text>Drink 2L water</Text>
          <Text>Low-carb lunch 🍱</Text>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  heading: { fontSize: 26, fontWeight: 'bold', marginBottom: 20 },
  card: { marginBottom: 15 }
});
