import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Modal,
  Alert,
  Linking
} from 'react-native';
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

const Referrals = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [referrals, setReferrals] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newReferral, setNewReferral] = useState({
    referrer_name: '', referrer_phone: '', friend_name: '', friend_phone: '', friend_email: '', friend_location: ''
  });

  const API_URL = 'https://buildncraft.in/api/admin/referrals.php';

  useEffect(() => {
    fetchReferrals();
  }, []);

  const fetchReferrals = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      const result = await response.json();
      if (result.status) {
        setReferrals(result.data || []);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to fetch referrals');
    } finally {
      setLoading(false);
    }
  };

  const handleAddReferral = async () => {
    if (!newReferral.referrer_name || !newReferral.referrer_phone || !newReferral.friend_name || !newReferral.friend_phone) {
      Alert.alert('Error', 'Required fields are missing');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add', ...newReferral }),
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', 'Referral added successfully');
        setAddModalVisible(false);
        setNewReferral({ referrer_name: '', referrer_phone: '', friend_name: '', friend_phone: '', friend_email: '', friend_location: '' });
        fetchReferrals();
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save referral');
    }
  };

  const handleApproveAndPay = (referralId) => {
    Alert.alert(
      'Approve & Pay',
      'Are you sure you want to approve and mark this reward as paid?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            try {
              const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'approve_and_pay', referral_id: referralId }),
              });
              const result = await response.json();
              if (result.status) {
                Alert.alert('Success', 'Referral approved and paid');
                fetchReferrals();
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', 'Action failed');
            }
          }
        }
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'paid': return P.success;
      case 'pending': return P.warning;
      case 'approved': return P.info;
      default: return P.subText;
    }
  };

  const getLeadStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'converted': return P.success;
      case 'follow-up': case 'followup': return P.warning;
      case 'new': return P.info;
      case 'fake': return P.accent;
      default: return P.subText;
    }
  };

  const filteredData = referrals.filter(item => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = item.referrer_name?.toLowerCase().includes(query) ||
      item.referrer_phone?.includes(query) ||
      item.friend_name?.toLowerCase().includes(query) ||
      item.friend_phone?.includes(query);

    const matchesFilter = filterStatus === 'all' || item.reward_status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const totals = {
    total: referrals.length,
    pending: referrals.filter(r => r.reward_status === 'pending').length,
    paid: referrals.filter(r => r.reward_status === 'paid').length,
    amount: referrals.reduce((sum, r) => sum + (parseFloat(r.reward_amount) || 0), 0)
  };

  const renderAnalyticCards = () => (
    <View style={styles.analyticsShelf}>
      <View style={styles.shelfHeader}>
        <Text headline bold style={{ color: P.text }}>Referral Stats</Text>
        <Text caption2 style={{ color: P.subText }}>Rewards Tracking</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20 }}
      >
        <AnalyticCard
          label="Total"
          count={totals.total}
          icon="user-friends"
          color={P.primary}
          bg="#F1F5F9"
          active={filterStatus === 'all'}
          onPress={() => setFilterStatus('all')}
        />
        <AnalyticCard
          label="Pending"
          count={totals.pending}
          icon="clock"
          color={P.warning}
          bg={P.warningBg}
          active={filterStatus === 'pending'}
          onPress={() => setFilterStatus('pending')}
        />
        <AnalyticCard
          label="Paid"
          count={totals.paid}
          icon="check-circle"
          color={P.success}
          bg={P.successBg}
          active={filterStatus === 'paid'}
          onPress={() => setFilterStatus('paid')}
        />
        <AnalyticCard
          label="Total Payout"
          count={`₹${(totals.amount / 1000).toFixed(1)}k`}
          icon="money-bill-wave"
          color={P.purple}
          bg="#F4ECF7"
          active={false}
          onPress={() => { }}
        />
      </ScrollView>
    </View>
  );

  return (
    <AdminBaseScreen renderTitle={() => null} style={{ backgroundColor: P.bg }}>
      <StatusBar barStyle="dark-content" />
      <View style={{ flex: 1 }}>
        <View style={styles.header}>
          <View>
            <Text title2 bold style={{ color: P.text }}>Referrals</Text>
            <Text caption1 style={{ color: P.subText }}>Manage referral rewards</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setAddModalVisible(true)}>
            <Icon name="plus" size={14} color="#FFF" />
            <Text caption1 bold style={{ color: '#FFF', marginLeft: 6 }}>Add Referral</Text>
          </TouchableOpacity>
        </View>

        {renderAnalyticCards()}

        <View style={styles.searchContainer}>
          <View style={styles.searchWrapper}>
            <Icon name="search" size={16} color={P.subText} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search referrers or friends..."
              placeholderTextColor={P.subText}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
          <View style={{ paddingHorizontal: 20 }}>
            {loading ? (
              <ActivityIndicator color={P.primary} style={{ marginTop: 40 }} />
            ) : filteredData.length > 0 ? (
              filteredData.map((item) => (
                <View key={item.referral_id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={styles.referrerInfo}>
                      <View style={styles.avatarMini}>
                        <Icon name="user" size={12} color={P.primary} />
                      </View>
                      <View>
                        <Text subhead bold style={{ color: P.text }}>{item.referrer_name}</Text>
                        <Text caption2 style={{ color: P.subText }}>Referrer • {item.referrer_phone}</Text>
                      </View>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.reward_status) + '20' }]}>
                      <Text overline bold style={{ color: getStatusColor(item.reward_status) }}>{item.reward_status.toUpperCase()}</Text>
                    </View>
                  </View>

                  <View style={styles.divider} />

                  <View style={styles.cardBody}>
                    <View style={styles.friendSection}>
                      <Text caption2 bold style={{ color: P.subText, marginBottom: 8, textTransform: 'uppercase' }}>Friend / Lead Details</Text>
                      <View style={styles.friendRow}>
                        <View style={{ flex: 1 }}>
                          <Text body2 bold style={{ color: P.text }}>{item.friend_name}</Text>
                          <Text caption1 style={{ color: P.subText }}>{item.friend_phone}</Text>
                        </View>
                        <View style={[styles.leadStatusTag, { backgroundColor: getLeadStatusColor(item.lead_status) + '15' }]}>
                          <Text overline bold style={{ color: getLeadStatusColor(item.lead_status) }}>{item.lead_status || 'NEW'}</Text>
                        </View>
                      </View>
                      {item.friend_location ? (
                        <View style={styles.infoLine}>
                          <Icon name="map-marker-alt" size={10} color={P.subText} style={{ width: 15 }} />
                          <Text caption1 style={{ color: P.subText }}>{item.friend_location}</Text>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.rewardSection}>
                      <View style={styles.rewardBox}>
                        <Text overline bold style={{ color: P.subText }}>Reward</Text>
                        <Text title3 bold style={{ color: P.purple }}>₹{item.reward_amount || 0}</Text>
                        <Text caption2 style={{ color: P.subText }}>{item.reward_percentage}% of budget</Text>
                      </View>
                      {item.reward_status === 'pending' && item.lead_status?.toLowerCase() === 'converted' && (
                        <TouchableOpacity
                          style={styles.payBtn}
                          onPress={() => handleApproveAndPay(item.referral_id)}
                        >
                          <Text caption2 bold style={{ color: '#FFF' }}>Approve & Pay</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <Text overline style={{ color: P.subText }}>Ref ID: {item.lead_ref_no || 'N/A'}</Text>
                    <Text overline style={{ color: P.subText }}>{item.created_at?.split(' ')[0]}</Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyWrap}>
                <Icon name="info-circle" size={40} color={P.border} />
                <Text body2 style={{ color: P.subText, marginTop: 15 }}>No referrals found.</Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Add Referral Modal */}
        <Modal visible={addModalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text title3 bold>Record New Referral</Text>
                <TouchableOpacity onPress={() => setAddModalVisible(false)}>
                  <Icon name="times" size={20} color={P.subText} />
                </TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text overline bold style={styles.sectionTitle}>Referrer Details</Text>
                <InputGroup label="Referrer Name *" value={newReferral.referrer_name} onChange={t => setNewReferral({ ...newReferral, referrer_name: t })} />
                <InputGroup label="Referrer Phone *" value={newReferral.referrer_phone} onChange={t => setNewReferral({ ...newReferral, referrer_phone: t })} keyboardType="phone-pad" />

                <View style={{ height: 1, backgroundColor: P.border, marginVertical: 20 }} />

                <Text overline bold style={styles.sectionTitle}>Friend (Lead) Details</Text>
                <InputGroup label="Friend Name *" value={newReferral.friend_name} onChange={t => setNewReferral({ ...newReferral, friend_name: t })} />
                <InputGroup label="Friend Phone *" value={newReferral.friend_phone} onChange={t => setNewReferral({ ...newReferral, friend_phone: t })} keyboardType="phone-pad" />
                <InputGroup label="Friend Email" value={newReferral.friend_email} onChange={t => setNewReferral({ ...newReferral, friend_email: t })} keyboardType="email-address" />
                <InputGroup label="Location" value={newReferral.friend_location} onChange={t => setNewReferral({ ...newReferral, friend_location: t })} />

                <Button full style={{ marginTop: 20, marginBottom: 30 }} onPress={handleAddReferral}>Save Referral</Button>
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
    activeOpacity={0.7}
    style={[
      styles.anaCard,
      { backgroundColor: active ? color : '#FFF', borderColor: active ? color : P.border }
    ]}
  >
    <View style={styles.anaIconRow}>
      <View style={[styles.anaIcon, { backgroundColor: active ? 'rgba(255,255,255,0.2)' : bg }]}>
        <Icon name={icon} size={14} color={active ? '#FFF' : color} />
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
      style={styles.modalInputStyle}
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
    marginBottom: 10,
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
  anaIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  searchContainer: { paddingHorizontal: 20, marginBottom: 20, marginTop: 5 },
  searchWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: 15, paddingHorizontal: 15, height: 50, borderWidth: 1, borderColor: P.border,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 5, elevation: 1
  },
  searchInput: { flex: 1, marginLeft: 10, color: P.text, fontSize: 14, paddingVertical: 0 },
  card: {
    backgroundColor: '#FFF', borderRadius: 20, padding: 18, marginBottom: 15,
    borderWidth: 1, borderColor: P.border, elevation: 2, shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 10
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  referrerInfo: { flexDirection: 'row', alignItems: 'center' },
  avatarMini: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 15 },
  cardBody: { flexDirection: 'row', justifyContent: 'space-between' },
  friendSection: { flex: 1, marginRight: 15 },
  friendRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 5 },
  leadStatusTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  infoLine: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  rewardSection: { alignItems: 'flex-end', justifyContent: 'space-between' },
  rewardBox: { alignItems: 'flex-end' },
  payBtn: { backgroundColor: P.success, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginTop: 10 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 10 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  sectionTitle: { color: P.subText, marginBottom: 15, marginTop: 5 },
  inputGroupStyle: { marginBottom: 15 },
  modalInputStyle: {
    backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: P.border,
    borderRadius: 12, paddingHorizontal: 12, height: 50, color: P.text, fontSize: 14
  },
  emptyWrap: { alignItems: 'center', marginTop: 60, opacity: 0.5 },
});

export default Referrals;
