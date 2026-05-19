import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Icon } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';

const AdminMaterial = () => {
  const { colors } = useTheme();

  const materials = [
    { id: '1', name: 'Cement (53 Grade)', quantity: '50 Bags', status: 'Pending', icon: 'cubes' },
    { id: '2', name: 'Steel (12mm)', quantity: '2 Tons', status: 'Delivered', icon: 'layer-group' },
  ];

  return (
    <AdminBaseScreen title="Material Tracker" showBackButton={true}>
      <ScrollView contentContainerStyle={{ padding: 15 }}>
        {materials.map((item, index) => (
          <View key={index} style={[styles.card, { backgroundColor: colors.card }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[styles.iconBox, { backgroundColor: '#E3F2FD' }]}>
                <Icon name={item.icon} size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1, marginLeft: 15 }}>
                <Text headline bold>{item.name}</Text>
                <Text caption1 grayColor>{item.quantity}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: item.status === 'Pending' ? '#FFF3E0' : '#E8F5E9' }]}>
                <Text caption2 style={{ color: item.status === 'Pending' ? '#FF9800' : '#4CAF50' }}>{item.status}</Text>
              </View>
            </View>
          </View>
        ))}
        <TouchableOpacity style={[styles.fab, { backgroundColor: colors.primary }]}>
          <Icon name="plus" size={24} color="white" solid />
        </TouchableOpacity>
      </ScrollView>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 15,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 0.5,
    borderColor: '#eee',
    marginBottom: 10,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  fab: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    alignSelf: 'flex-end'
  }
});

export default AdminMaterial;
