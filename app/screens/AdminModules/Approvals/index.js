import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Icon } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';

const AdminApprovals = () => {
  const { colors } = useTheme();
  const [selectedTab, setSelectedTab] = useState('pending');

  const approvals = [
    { id: '1', title: 'Site Inspection Report', project: 'Project Alpha', status: 'Pending', date: '12 Feb 2026' },
    { id: '2', title: 'Material Purchase Order', project: 'Project Beta', status: 'Approved', date: '10 Feb 2026' },
  ];

  return (
    <AdminBaseScreen title="Approval Workflow" showBackButton={true}>
      <View style={[styles.tabContainer, { borderBottomColor: '#eee' }]}>
        <TouchableOpacity
          style={[styles.tabItem, selectedTab === 'pending' && { borderBottomColor: colors.primary }]}
          onPress={() => setSelectedTab('pending')}
        >
          <Text headline style={{ color: selectedTab === 'pending' ? colors.primary : colors.text }}>Pending</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabItem, selectedTab === 'history' && { borderBottomColor: colors.primary }]}
          onPress={() => setSelectedTab('history')}
        >
          <Text headline style={{ color: selectedTab === 'history' ? colors.primary : colors.text }}>History</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 15 }}>
        {approvals.map((item, index) => (
          <View key={index} style={[styles.card, { backgroundColor: colors.card }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
              <Text headline bold>{item.title}</Text>
              <View style={[styles.badge, { backgroundColor: item.status === 'Pending' ? '#FFF3E0' : '#E8F5E9' }]}>
                <Text caption2 style={{ color: item.status === 'Pending' ? '#FF9800' : '#4CAF50' }}>{item.status}</Text>
              </View>
            </View>
            <Text caption1 grayColor>{item.project}</Text>
            <View style={styles.divider} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text caption2 grayColor>{item.date}</Text>
              <TouchableOpacity>
                <Text caption2 primaryColor bold>View Details</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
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
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 10,
  }
});

export default AdminApprovals;
