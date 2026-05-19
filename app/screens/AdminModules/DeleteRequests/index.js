
import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Alert
} from 'react-native';
import { Text, Icon } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useNavigation } from '@react-navigation/native';
import moment from 'moment';

// Modern Color Palette (Aligned with CRM/Finance)
const P = {
  bg: '#F5F7FA',
  surface: '#FFFFFF',
  primary: '#2C3E50', // Navy
  accent: '#E74C3C', // Red (Deletion/Alert)
  text: '#2C3E50',
  subText: '#7F8C8D',
  border: '#E0E6ED',
  success: '#27AE60', // Green (Processed)
  warning: '#F39C12', // Orange (Pending)
  info: '#3498DB',
  purple: '#8E44AD',
  teal: '#16A085',
};

const AdminDeleteRequests = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState(null);
  const [requests, setRequests] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');

  const API_URL = 'https://buildncraft.in/api/admin/deletion_requests.php';

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      const result = await response.json();
      if (result.status) {
        setSummary(result.summary);
        setRequests(result.requests || []);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to fetch deletion requests');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  const filteredRequests = requests.filter(r => {
    if (filterStatus === 'All') return true;
    return r.status?.toLowerCase() === filterStatus.toLowerCase();
  });

  const renderSummary = () => {
    if (!summary) return null;
    return (
      <View style={styles.analyticsShelf}>
        <View style={styles.shelfHeader}>
          <Text headline bold style={{ color: P.text }}>Requests Snapshot</Text>
          <Text caption2 style={{ color: P.subText }}>Privacy management</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>
          <AnalyticCard
            label="Total"
            count={summary.total}
            icon="trash-alt"
            color={P.primary}
            bg="#F1F5F9"
            active={filterStatus === 'All'}
            onPress={() => setFilterStatus('All')}
          />
          <AnalyticCard
            label="Pending"
            count={summary.pending}
            icon="clock"
            color={P.warning}
            bg={P.warning + '15'}
            active={filterStatus === 'Pending'}
            onPress={() => setFilterStatus('Pending')}
          />
          <AnalyticCard
            label="Processed"
            count={summary.processed}
            icon="check-circle"
            color={P.success}
            bg={P.success + '15'}
            active={filterStatus === 'Processed'}
            onPress={() => setFilterStatus('Processed')}
          />
        </ScrollView>
      </View>
    );
  };

  const renderRequestItem = ({ item }) => (
    <View style={styles.requestCard}>
      <View style={styles.cardHeader}>
        <View style={styles.userInfo}>
          <View style={styles.avatarMini}>
            <Text bold style={{ color: P.primary, fontSize: 12 }}>{item.username?.charAt(0) || 'U'}</Text>
          </View>
          <View>
            <Text body2 bold style={{ color: P.text }}>{item.username}</Text>
            <Text overline style={{ color: P.subText }}>Phone: {item.phone}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'pending' ? P.warning + '15' : P.success + '15' }]}>
          <Text overline bold style={{ color: item.status === 'pending' ? P.warning : P.success }}>
            {item.status?.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.reasonBox}>
        <Text caption2 bold style={{ color: P.subText, marginBottom: 5 }}>REASON FOR DELETION</Text>
        <Text body2 style={{ color: P.text, lineHeight: 20 }}>{item.reason || 'No reason provided.'}</Text>
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.footerInfo}>
          <Icon name="calendar-alt" size={10} color={P.subText} />
          <Text overline style={{ color: P.subText, marginLeft: 5 }}>
            {moment(item.request_date).format('DD MMM YYYY, hh:mm A')}
          </Text>
        </View>
        <View style={styles.actions}>
          {item.status === 'pending' && (
            <TouchableOpacity
              style={styles.processBtn}
              onPress={() => Alert.alert('Process Request', 'This would mark the request as processed in the system.')}
            >
              <Icon name="check" size={12} color="#FFF" />
              <Text overline bold style={{ color: '#FFF', marginLeft: 5 }}>PROCESS</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <AdminBaseScreen renderTitle={() => null} style={{ backgroundColor: P.bg }}>
      <StatusBar barStyle="dark-content" />
      <View style={{ flex: 1 }}>
        <View style={styles.header}>
          <View>
            <Text title2 bold style={{ color: P.text }}>Delete Requests</Text>
            <Text caption1 style={{ color: P.subText }}>Manage account removal data</Text>
          </View>
          <View style={styles.privacyBadge}>
            <Icon name="shield-alt" size={14} color={P.teal} />
            <Text overline bold style={{ color: P.teal, marginLeft: 6 }}>PRIVACY SECURED</Text>
          </View>
        </View>

        {renderSummary()}

        <FlatList
          data={filteredRequests}
          renderItem={renderRequestItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Icon name="user-shield" size={50} color={P.border} />
              <Text body2 style={{ color: P.subText, marginTop: 15 }}>No deletion requests found.</Text>
            </View>
          }
        />
      </View>
    </AdminBaseScreen>
  );
};

// --- Helpers ---

const AnalyticCard = ({ label, count, color, bg, icon, active, onPress }) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={onPress}
    style={[
      styles.anaCard,
      active && { borderColor: color, borderWidth: 1.5, backgroundColor: bg }
    ]}
  >
    <View style={styles.anaIconRow}>
      <View style={[styles.cardIconWrap, { backgroundColor: active ? '#FFF' : bg }]}>
        <Icon name={icon} size={14} color={color} />
      </View>
      <Text title3 bold style={{ color: P.text }}>{count}</Text>
    </View>
    <Text overline bold style={{ color: P.subText, marginTop: 10 }}>{label.toUpperCase()}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 15, paddingBottom: 20,
  },
  privacyBadge: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#E0F2F1',
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20
  },
  analyticsShelf: {
    backgroundColor: '#FFF', paddingVertical: 20, borderBottomLeftRadius: 10, borderBottomRightRadius: 10,
    marginBottom: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3
  },
  shelfHeader: { paddingHorizontal: 20, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  anaCard: {
    minWidth: 140, backgroundColor: '#FFF', borderRadius: 18, padding: 12, marginRight: 12, height: 80,
    borderWidth: 1, borderColor: P.border, justifyContent: 'center'
  },
  anaIconRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardIconWrap: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  requestCard: {
    backgroundColor: '#FFF', borderRadius: 22, padding: 20, marginBottom: 15,
    borderWidth: 1, borderColor: P.border, elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 10
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  userInfo: { flexDirection: 'row', alignItems: 'center' },
  avatarMini: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  reasonBox: { backgroundColor: '#F8FAFC', padding: 15, borderRadius: 15, marginBottom: 20 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F5F7FA', paddingTop: 15 },
  footerInfo: { flexDirection: 'row', alignItems: 'center' },
  processBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: P.success, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  emptyWrap: { alignItems: 'center', marginTop: 100, opacity: 0.5 }
});

export default AdminDeleteRequests;
