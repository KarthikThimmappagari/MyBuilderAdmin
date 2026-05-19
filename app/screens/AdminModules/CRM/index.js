import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { View, ScrollView, StyleSheet, TouchableOpacity, StatusBar, ActivityIndicator, Modal, Alert, Linking } from 'react-native';
import { Text, Icon, TextInput, Button } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useNavigation } from '@react-navigation/native';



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
  purple: '#8E44AD',
  teal: '#16A085',
  successBg: '#E9F7EF',
  warningBg: '#FEF9E7',
  infoBg: '#EBF5FB',
};

const AdminCRM = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState([]);
  const [summary, setSummary] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [addModalVisible, setAddModalVisible] = useState(false);

  const [newLead, setNewLead] = useState({
    name: '', phone: '', email: '', location: '', requirement: ''
  });

  const { user } = useSelector((state) => state.auth);
  const { permissions: rolesPermissions } = useSelector((state) => state.role);
  const userRolePermissions = user ? rolesPermissions[user?.role_id] : null;

  const isSuperAdmin = user?.role_id == 10;

  const checkPerm = (module, action = 'view') => {
    if (isSuperAdmin) return true;
    if (!userRolePermissions) return true;

    // Map 'leads' or other names to 'crm' if needed
    const apiModule = module === 'leads' ? 'crm' : module;

    const modulePerms = userRolePermissions.module_permissions?.[apiModule];
    if (modulePerms && modulePerms[action]) {
      return true;
    }
    return false;
  };

  const API_URL = 'https://buildncraft.in/api/admin/crm.php';

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      const result = await response.json();
      if (result.status) {
        setLeads(result.leads || []);
        setSummary(result.summary);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLead = async () => {
    if (!newLead.name || !newLead.phone) {
      Alert.alert('Error', 'Name and Phone are required');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add', ...newLead }),
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', 'Lead added successfully');
        setAddModalVisible(false);
        setNewLead({ name: '', phone: '', email: '', location: '', requirement: '' });
        fetchLeads();
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save lead');
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'followup': return P.warning;
      case 'converted': return P.success;
      case 'new': return P.info;
      case 'fake': return P.accent;
      case 'not_interested': return P.subText;
      default: return P.subText;
    }
  };

  const getStatusBg = (status) => {
    switch (status?.toLowerCase()) {
      case 'followup': return P.warningBg;
      case 'converted': return P.successBg;
      case 'new': return P.infoBg;
      case 'fake': return '#FDEDEC';
      case 'not_interested': return '#F2F4F4';
      default: return '#F2F4F4';
    }
  };

  const filteredLeads = leads.filter(l => {
    const matchesSearch = l.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.phone?.includes(searchQuery);
    const matchesFilter = filterStatus === 'all' || l.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // --- Renderers ---

  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <Text title2 bold style={{ color: P.text }}>CRM Dashboard</Text>
        <Text caption1 style={{ color: P.subText }}>Manage your leads efficiently</Text>
      </View>
      {checkPerm('leads', 'add') && (
        <TouchableOpacity style={styles.addBtn} onPress={() => setAddModalVisible(true)}>
          <Icon name="plus" size={14} color="#FFF" />
          <Text caption1 bold style={{ color: '#FFF', marginLeft: 6 }}>New Lead</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderSummary = () => (
    <View style={styles.analyticsShelf}>

      <View style={styles.shelfHeader}>
        <Text headline bold style={{ color: P.text }}>Analytics Overview</Text>
        <Text caption2 style={{ color: P.subText }}>Real-time updates</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20 }}
      >
        <AnalyticCard
          label="Total"
          count={leads.length}
          icon="users"
          color={P.primary}
          bg="#F1F5F9"
          active={filterStatus === 'all'}
          onPress={() => setFilterStatus('all')}
        />
        {summary && Object.keys(summary).map(key => (
          <AnalyticCard
            key={key}
            label={key.replace('_', ' ')}
            count={summary[key]}
            icon={getStatusIcon(key)}
            color={getStatusColor(key)}
            bg={getStatusBg(key)}
            active={filterStatus === key}
            onPress={() => setFilterStatus(key)}
          />
        ))}
      </ScrollView>
    </View>
  );

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'new': return 'star';
      case 'followup': return 'history';
      case 'converted': return 'check-double';
      case 'fake': return 'user-slash';
      case 'not_interested': return 'times-circle';
      default: return 'info-circle';
    }
  };

  return (
    <AdminBaseScreen title="CRM Dashboard" renderTitle={() => null} style={{ backgroundColor: P.bg }}>
      <StatusBar barStyle="dark-content" />
      <View style={{ flex: 1 }}>
        {renderHeader()}
        {renderSummary()}

        <View style={styles.searchContainer}>
          <View style={styles.searchWrapper}>
            <Icon name="search" size={16} color={P.subText} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or phone..."
              placeholderTextColor={P.subText}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
          <View style={{ paddingHorizontal: 10 }}>
            {loading ? (
              <ActivityIndicator color={P.primary} style={{ marginTop: 40, marginBottom: 40 }} />
            ) : filteredLeads.length > 0 ? (
              filteredLeads.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.card}
                  activeOpacity={0.9}
                  onPress={() => navigation.navigate('LeadDetails', { leadId: item.id })}
                >
                  <View style={styles.cardHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <View style={[styles.avatar, { backgroundColor: '#E8F6F3' }]}>
                        <Text headline bold style={{ color: P.teal }}>{item.name?.charAt(0) || '?'}</Text>
                      </View>
                      <View>
                        <Text headline bold style={{ color: P.text }}>{item.name || 'Unnamed'}</Text>
                        <Text caption2 style={{ color: P.subText }}>{item.ref_no}</Text>
                      </View>
                    </View>
                    <View style={[styles.statusBadgeSmall, { backgroundColor: getStatusBg(item.status) }]}>
                      <Text overline bold style={{ color: getStatusColor(item.status) }}>{item.status.toUpperCase()}</Text>
                    </View>
                  </View>
                  <View style={styles.cardBody}>
                    <View style={styles.infoRow}>
                      <Icon name="phone-alt" size={12} color={P.subText} style={{ width: 20 }} />
                      <Text caption1 style={{ color: P.text }}>{item.phone}</Text>
                    </View>
                    {item.location ? (
                      <View style={[styles.infoRow, { marginTop: 6 }]}>
                        <Icon name="map-marker-alt" size={12} color={P.subText} style={{ width: 20 }} />
                        <Text caption1 style={{ color: P.text }} numberOfLines={1}>{item.location}</Text>
                      </View>
                    ) : null}
                  </View>
                  <View style={styles.cardFooter}>
                    <Text overline style={{ color: P.subText }}>Created: {item.created_at?.split(' ')[0]}</Text>
                    <Icon name="chevron-right" size={12} color={P.border} />
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyWrap}>
                <Icon name="frown-open" size={40} color={P.border} />
                <Text body2 style={{ color: P.subText, marginTop: 15 }}>No leads found Matching your filter.</Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Add Lead Modal */}
        <Modal visible={addModalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text title3 bold>Register New Lead</Text>
                <TouchableOpacity onPress={() => setAddModalVisible(false)}><Icon name="times" size={20} color={P.subText} /></TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                <InputGroup label="Full Name *" value={newLead.name} onChange={t => setNewLead({ ...newLead, name: t })} />
                <InputGroup label="Phone Number *" value={newLead.phone} onChange={t => setNewLead({ ...newLead, phone: t })} keyboardType="phone-pad" />
                <InputGroup label="Email Address" value={newLead.email} onChange={t => setNewLead({ ...newLead, email: t })} keyboardType="email-address" />
                <InputGroup label="Preferred Location" value={newLead.location} onChange={t => setNewLead({ ...newLead, location: t })} />
                <InputGroup label="Specific Requirement" value={newLead.requirement} onChange={t => setNewLead({ ...newLead, requirement: t })} multiline />
                <Button full style={{ marginTop: 20, marginBottom: 30 }} onPress={handleAddLead}>Save Lead</Button>
              </ScrollView>
            </View>
          </View>
        </Modal>

      </View>
    </AdminBaseScreen>
  );
};

// --- Helpers ---

const AnalyticCard = ({ label, count, color, bg, icon, active, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.8}
    style={[
      styles.anaCard,
      { backgroundColor: active ? color : '#FFF', borderColor: active ? color : P.border }
    ]}
  >
    <View style={styles.anaIconRow}>
      <View style={[styles.cardIconWrap, { backgroundColor: active ? 'rgba(255,255,255,0.2)' : (bg || '#F8FAFC') }]}>
        <Icon name={icon || 'chart-bar'} size={14} color={active ? '#FFF' : color} />
      </View>
      <Text title3 bold style={{ color: active ? '#FFF' : P.text }}>{count}</Text>
    </View>
    <Text overline bold style={{ color: active ? 'rgba(255,255,255,0.8)' : P.subText, marginTop: 10 }}>{label.toUpperCase()}</Text>
  </TouchableOpacity>
);

const InputGroup = ({ label, value, onChange, ...rest }) => (
  <View style={styles.inputGroupStyle}>
    <Text caption1 bold style={{ marginBottom: 8, color: P.text }}>{label}</Text>
    <TextInput
      style={[styles.modalInputStyle, rest.multiline && { height: 80, textAlignVertical: 'top' }]}
      value={value}
      onChangeText={onChange}
      placeholderTextColor="#94A3B8"
      {...rest}
    />
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 15, paddingBottom: 20,
  },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: P.primary,
    paddingHorizontal: 15, paddingVertical: 10, borderRadius: 25, elevation: 3
  },
  analyticsShelf: {
    backgroundColor: '#FFF',
    paddingVertical: 20,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3
  },
  shelfHeader: {
    paddingHorizontal: 20, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  anaCard: {
    minWidth: 130,
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 12,
    marginRight: 12,
    height: 80,
    borderWidth: 1,
    borderColor: P.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    justifyContent: 'center'
  },
  anaIconRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardIconWrap: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  searchContainer: { paddingHorizontal: 20, marginBottom: 20, marginTop: 5 },
  searchWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: 15, paddingHorizontal: 15, height: 48, borderWidth: 1, borderColor: P.border,
  },
  searchInput: { flex: 1, marginLeft: 10, color: P.text, fontSize: 14, paddingVertical: 0 },
  card: {
    backgroundColor: '#FFF', borderRadius: 20, padding: 18, marginBottom: 15,
    borderWidth: 1, borderColor: P.border, elevation: 2, shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 10
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  statusBadgeSmall: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 15 },
  infoRow: { flexDirection: 'row', alignItems: 'center' },
  cardFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 15, borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 12
  },
  emptyWrap: { alignItems: 'center', marginTop: 60 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  inputGroupStyle: { marginBottom: 15 },
  modalInputStyle: {
    backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: P.border,
    borderRadius: 12, paddingHorizontal: 12, height: 50, color: P.text, fontSize: 14
  }
});

export default AdminCRM;

