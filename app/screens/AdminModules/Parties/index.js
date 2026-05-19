import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Dimensions, Image, StatusBar } from 'react-native';
import { Text, Icon, SafeAreaView, TextInput } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useNavigation } from '@react-navigation/native';

import { useSelector } from 'react-redux';

const { width } = Dimensions.get('window');

// Modern Color Palette
const P = {
  bg: '#F5F7FA',
  surface: '#FFFFFF',
  primary: '#2C3E50', // Navy
  accent: '#E74C3C', // Red
  text: '#2C3E50',
  subText: '#7F8C8D',
  border: '#E0E6ED',
  success: '#27AE60',
  warning: '#F39C12',
  info: '#3498DB',
  green: '#2ECC71',
  teal: '#16A085'
};

const AdminParties = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const { user } = useSelector((state) => state.auth);
  const { permissions: rolesPermissions } = useSelector((state) => state.role);
  const userRolePermissions = user ? rolesPermissions[user?.role_id] : null;

  const isSuperAdmin = user?.role_id == 10;

  const checkPerm = (module, action = 'view') => {
    if (isSuperAdmin) return true;
    if (!userRolePermissions) return true;

    const modulePerms = userRolePermissions.module_permissions?.[module];
    if (modulePerms && modulePerms[action]) {
      return true;
    }
    return false;
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // --- Data based on the reference image ---
  const parties = [
    { id: '1', name: '9 DS Architects', in: '0.00', out: '31,000.00', balance: '0.00', matReceived: '-', status: 'active' },
    { id: '2', name: 'ARK Consultants', in: '0.00', out: '27,000.00', balance: '0.00', matReceived: '-', status: 'active' },
    { id: '3', name: 'Arun Trading Co', in: '0.00', out: '734,436.00', balance: '0.00', matReceived: '734,436.00', status: 'active' },
    { id: '4', name: 'Digital Survey Kishore', in: '0.00', out: '13,000.00', balance: '0.00', matReceived: '-', status: 'active' },
    { id: '5', name: 'Electrician Velocity Swarnalatha', in: '0.00', out: '20,000.00', balance: '0.00', matReceived: '-', status: 'active' },
    { id: '6', name: 'Excavation Komuraiah', in: '0.00', out: '45,000.00', balance: '0.00', matReceived: '-', status: 'active' },
    { id: '7', name: 'KN INFRA', in: '0.00', out: '99,000.00', balance: '0.00', matReceived: '99,000.00', status: 'active' },
    { id: '8', name: 'Material Others', in: '0.00', out: '186,100.00', balance: '0.00', matReceived: '186,100.00', status: 'active' },
    { id: '9', name: 'Mestri Jairaj', in: '0.00', out: '500,000.00', balance: '0.00', matReceived: '-', status: 'active' },
  ];

  // --- Renderer ---
  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <Text title2 bold style={{ color: P.text }}>Parties</Text>
      </View>
      {checkPerm('parties', 'add') && (
        <TouchableOpacity style={styles.addBtn} onPress={() => Alert.alert('Add Party', 'Functionality coming soon')}>
          <Icon name="plus" size={14} color="#FFF" />
          <Text caption1 bold style={{ color: '#FFF', marginLeft: 6 }}>Add Party</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderControls = () => (
    <View style={styles.controlsContainer}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text caption1 style={{ color: P.subText, marginRight: 10 }}>Show</Text>
        <View style={styles.dropdown}>
          <Text caption2 bold style={{ color: P.text }}>10</Text>
          <Icon name="chevron-down" size={10} color={P.subText} style={{ marginLeft: 5 }} />
        </View>
        <Text caption1 style={{ color: P.subText, marginLeft: 10 }}>entries</Text>
      </View>

      <View style={styles.searchWrapper}>
        <Icon name="search" size={14} color={P.subText} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          placeholderTextColor={P.subText}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
    </View>
  );

  const renderPartyCard = (item, index) => (
    <TouchableOpacity key={item.id} style={styles.card} activeOpacity={0.9}>
      <View style={styles.cardHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <View style={styles.indexBadge}>
            <Text caption2 bold style={{ color: P.subText }}>{item.id}</Text>
          </View>
          <View style={styles.avatarPlaceholder}>
            <Text headline bold style={{ color: P.primary }}>{item.name.charAt(0)}</Text>
          </View>
          <Text headline bold style={{ color: P.text, flex: 1, marginLeft: 10 }} numberOfLines={1}>
            {item.name}
          </Text>
        </View>
        {(checkPerm('parties', 'edit') || checkPerm('parties', 'delete')) && (
          <TouchableOpacity onPress={() => Alert.alert('Options', 'Edit/Delete options coming soon')}>
            <Icon name="ellipsis-v" size={14} color={P.subText} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.divider} />

      <View style={styles.statsGrid}>
        <View style={[styles.statBox, { alignItems: 'flex-start' }]}>
          <Text caption2 style={{ color: P.subText, marginBottom: 4 }}>In / Out</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text caption2 bold style={{ color: P.green }}>In: ₹{item.in}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
            <Text caption2 bold style={{ color: P.accent }}>Out: ₹{item.out}</Text>
          </View>
        </View>

        <View style={[styles.statBox, { alignItems: 'center' }]}>
          <Text caption2 style={{ color: P.subText, marginBottom: 4 }}>Balance</Text>
          <View style={[styles.badge, { backgroundColor: P.green }]}>
            <Text caption2 bold style={{ color: '#FFF' }}>₹{item.balance} /-</Text>
          </View>
        </View>

        <View style={[styles.statBox, { alignItems: 'flex-end' }]}>
          <Text caption2 style={{ color: P.subText, marginBottom: 4 }}>Mat. Received (GRN)</Text>
          {item.matReceived !== '-' ? (
            <View style={[styles.badge, { backgroundColor: P.info }]}>
              <Text caption2 bold style={{ color: '#FFF' }}>₹{item.matReceived} /-</Text>
            </View>
          ) : (
            <Text caption2 style={{ color: P.subText }}>-</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <AdminBaseScreen
      title="Parties & Vendors"
      renderTitle={() => null}
      style={{ backgroundColor: P.bg }}
    >
      <StatusBar barStyle="dark-content" backgroundColor={P.bg} />
      <View style={{ flex: 1, backgroundColor: P.bg }}>
        {renderHeader()}

        <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
          {renderControls()}
          <View style={{ paddingHorizontal: 20 }}>
            {parties.map(renderPartyCard)}
          </View>
        </ScrollView>
      </View>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: P.primary,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 25,
    shadowColor: P.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
    marginTop: 10
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 48,
    borderWidth: 1,
    borderColor: P.border,
    width: 150
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    color: P.text,
    fontSize: 12,
    paddingVertical: 0
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: P.border
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  indexBadge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#F7F9F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EBF5FB',
    alignItems: 'center',
    justifyContent: 'center'
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F3F6',
    marginBottom: 15
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  statBox: {
    // flex: 1, // Removed flex: 1 to prevent squeezing if content is wide, or use width
    width: '33%', // Explicit width division
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  }
});

export default AdminParties;
