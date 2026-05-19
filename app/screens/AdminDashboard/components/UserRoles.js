import React from 'react';
import { View, FlatList, StyleSheet, Image } from 'react-native';
import { Text, Icon } from '@/components';
import { BaseColor, useTheme, Images } from '@/config';

const dummyRoles = [
  { id: '1', name: 'Admin', count: 3, icon: 'user-shield' },
  { id: '2', name: 'Manager', count: 8, icon: 'user-tie' },
  { id: '3', name: 'Worker', count: 45, icon: 'hard-hat' },
  { id: '4', name: 'Client', count: 120, icon: 'user' },
];

const UserRoles = () => {
  const { colors } = useTheme();

  const renderItem = ({ item }) => (
    <View style={[styles.roleItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight || '#e3f2fd' }]}>
        <Icon name={item.icon} size={24} color={colors.primary} solid />
      </View>
      <View style={{ marginLeft: 10, flex: 1 }}>
        <Text headline bold>{item.name}</Text>
        <Text caption1 grayColor>{item.count} Users</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text title3 bold style={{ marginBottom: 10 }}>User Roles</Text>
      <FlatList
        data={dummyRoles}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        scrollEnabled={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 0,
  },
  row: {
    justifyContent: 'space-between',
  },
  roleItem: {
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  iconContainer: {
    padding: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default UserRoles;
