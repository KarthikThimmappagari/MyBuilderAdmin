
import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Linking,
  Dimensions
} from 'react-native';
import { Text, Icon } from '@/components';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useNavigation, useRoute } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const P = {
  bg: '#F8FAFC',
  primary: '#2C3E50',
  text: '#2C3E50',
  subText: '#64748B',
  border: '#E2E8F0',
  info: '#3B82F6',
  success: '#10B981',
  accent: '#E74C3C',
  warning: '#F59E0B',
};

const PartyFinanceDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { party } = route.params || {};

  if (!party) return null;

  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '₹0';
    return '₹' + Math.abs(amount).toLocaleString();
  };

  const renderFinancialRow = (label, value, color = P.text, icon) => (
    <View style={styles.infoRow}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={[styles.iconBox, { backgroundColor: color + '10' }]}>
          <Icon name={icon} size={12} color={color} />
        </View>
        <Text caption1 bold style={{ color: P.subText, marginLeft: 10 }}>{label.toUpperCase()}</Text>
      </View>
      <Text body1 bold style={{ color: color }}>{formatCurrency(value)}</Text>
    </View>
  );

  return (
    <AdminBaseScreen
      title="Finance Details"
      showBackButton={true}
      style={{ backgroundColor: P.bg }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        {/* Profile Section */}
        <View style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: P.info + '15' }]}>
            <Text title1 bold style={{ color: P.info }}>{party.party_name?.charAt(0)}</Text>
          </View>
          <Text title2 bold style={{ color: P.text, marginTop: 15 }}>{party?.party_name}</Text>
          {console.log("party_type", party)}

          <View style={[styles.tag, { backgroundColor: P.primary + '10' }]}>
            <Text overline bold style={{ color: P.primary }}>{party.party_type_name?.toUpperCase() || party?.party_type?.toUpperCase()}</Text>
          </View>
          <Text caption1 style={{ color: P.subText, marginTop: 8 }}>{party.phone}</Text>
        </View>

        {/* Balance Highlight Box */}
        <View style={[styles.balanceBox, { backgroundColor: party.balance >= 0 ? P.success : P.accent }]}>
          <Text overline bold style={{ color: '#FFF', opacity: 0.9 }}>CURRENT OUTSTANDING</Text>
          <Text title1 bold style={{ color: '#FFF', marginTop: 5 }}>{formatCurrency(party.balance)}</Text>
          <View style={styles.balanceStatus}>
            <Text caption2 bold style={{ color: '#FFF' }}>
              {party.balance >= 0 ? 'PAYABLE TO PARTNER' : 'RECEIVABLE FROM PARTNER'}
            </Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.section}>
          <Text subtitle2 bold style={{ color: P.text, marginBottom: 15 }}>Financial Breakdown</Text>
          <View style={styles.card}>
            {renderFinancialRow('Total Payments In', party.total_in, P.success, 'arrow-down')}
            {renderFinancialRow('Total Payments Out', party.total_out, P.accent, 'arrow-up')}
            {renderFinancialRow('GRN Value', party.total_grn, P.info, 'boxes')}

            <View style={[styles.infoRow, { borderBottomWidth: 0, marginTop: 10, paddingTop: 15, borderTopWidth: 1, borderTopColor: P.border }]}>
              <Text body2 bold style={{ color: P.text }}>Net Position</Text>
              <Text title3 bold style={{ color: party.balance >= 0 ? P.success : P.accent }}>
                {party.balance >= 0 ? '+' : '-'}{formatCurrency(party.balance)}
              </Text>
            </View>
          </View>
        </View>

        {/* Note / Action Section */}
        {/* <View style={styles.actionGrid}> */}
        <TouchableOpacity style={styles.actionBtn} onPress={() => Linking.openURL(`tel:${party.phone}`)}>
          <Icon name="phone" size={18} color={P.info} />
          <Text caption1 bold style={{ color: P.info, marginTop: 8 }}>CALL PARTNER</Text>
        </TouchableOpacity>
        {/* <TouchableOpacity style={styles.actionBtn} onPress={() => Alert.alert('Statement', 'Requesting full ledger statement...')}>
            <Icon name="file-invoice" size={18} color={P.purple} />
            <Text caption1 bold style={{ color: P.purple, marginTop: 8 }}>LEDGER</Text>
          </TouchableOpacity> */}
        {/* </View> */}

      </ScrollView>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20 },
  profileCard: { alignItems: 'center', marginBottom: 25 },
  avatar: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  tag: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginTop: 10 },
  balanceBox: { padding: 25, borderRadius: 24, alignItems: 'center', marginBottom: 30, elevation: 4 },
  balanceStatus: { marginTop: 10, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)' },
  section: { marginBottom: 25 },
  card: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, elevation: 2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F8FAFC', justifyContent: 'space-between' },
  iconBox: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  actionGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 50 },
  actionBtn: { flex: 0.48, backgroundColor: '#FFF', borderRadius: 20, padding: 20, alignItems: 'center', elevation: 2 }
});

export default PartyFinanceDetails;
