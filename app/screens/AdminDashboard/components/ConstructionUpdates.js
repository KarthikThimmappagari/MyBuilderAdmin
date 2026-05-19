import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Text, Icon, Card } from '@/components';
import { BaseColor, useTheme } from '@/config';

const dummyUpdates = [
  { id: '1', title: 'Foundation Completed', date: '2023-10-01', description: 'Foundation work for Block A is 100% complete.' },
  { id: '2', title: 'Roofing Started', date: '2023-10-05', description: 'Roofing structure installation has begun on Block B.' },
  { id: '3', title: 'Plumbing Works', date: '2023-10-10', description: 'Plumbing lines are being laid for the ground floor.' },
  { id: '4', title: 'Electrical Wiring', date: '2023-10-12', description: 'Initial wiring setup for the first floor is in progress.' },
];

const ConstructionUpdates = () => {
  const { colors } = useTheme();

  const renderItem = ({ item }) => (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <Text headline bold>{item.title}</Text>
        <Text caption1 grayColor>{item.date}</Text>
      </View>
      <Text body2 style={{ marginTop: 8 }}>{item.description}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text title3 bold style={{ marginBottom: 10 }}>Construction Updates</Text>
      <FlatList
        data={dummyUpdates}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        scrollEnabled={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  card: {
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default ConstructionUpdates;
