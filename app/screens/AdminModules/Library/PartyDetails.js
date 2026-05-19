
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
  warning: '#F59E0B',
};

const PartyDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { party } = route.params || {};

  if (!party) return null;

  const renderSection = (title, icon, items) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Icon name={icon} size={16} color={P.primary} />
        <Text title3 bold style={{ color: P.text, marginLeft: 10 }}>{title}</Text>
      </View>
      <View style={styles.card}>
        {items.map((item, index) => (
          <View key={index} style={[styles.infoRow, index === items.length - 1 && { borderBottomWidth: 0 }]}>
            <Text caption1 bold style={{ color: P.subText, width: '35%' }}>{item.label}</Text>
            <Text body2 style={{ color: P.text, flex: 1 }}>{item.value || 'N/A'}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const openDocument = (url) => {
    if (url) Linking.openURL(url);
  };

  return (
    <AdminBaseScreen
      title="Party Details"
      style={{ backgroundColor: P.bg }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.profileHeader}>
          <View style={[styles.avatar, { backgroundColor: P.info + '15' }]}>
            <Text title1 bold style={{ color: P.info }}>{party.party_name?.charAt(0)}</Text>
          </View>
          <Text title2 bold style={{ color: P.text, marginTop: 15 }}>{party.party_name}</Text>
          <View style={[styles.tag, { backgroundColor: P.primary + '10' }]}>
            <Text overline bold style={{ color: P.primary }}>
              {(party.party_type_name || party.party_type || 'Regular Party').toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <TouchableOpacity style={styles.statBox} onPress={() => Linking.openURL(`tel:${party.phone}`)}>
            <Icon name="phone" size={20} color={P.success} />
            <Text caption2 bold style={{ color: P.subText, marginTop: 5 }}>CALL</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statBox} onPress={() => Linking.openURL(`mailto:${party.email}`)}>
            <Icon name="envelope" size={20} color={P.info} />
            <Text caption2 bold style={{ color: P.subText, marginTop: 5 }}>EMAIL</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statBox} onPress={() => navigation.navigate('PartyEntry', { item: party })}>
            <Icon name="edit" size={20} color={P.warning} />
            <Text caption2 bold style={{ color: P.subText, marginTop: 5 }}>EDIT</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text subtitle2 bold style={{ color: P.text, marginBottom: 15, paddingHorizontal: 5 }}>CONTACT INFORMATION</Text>
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Icon name="phone-alt" size={14} color={P.subText} style={{ width: 25 }} />
              <View>
                <Text caption2 style={{ color: P.subText }}>Primary Phone</Text>
                <Text body2 bold style={{ color: P.text }}>{party.phone}</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Icon name="envelope" size={14} color={P.subText} style={{ width: 25 }} />
              <View>
                <Text caption2 style={{ color: P.subText }}>Email Address</Text>
                <Text body2 bold style={{ color: P.text }}>{party.email || 'No email provided'}</Text>
              </View>
            </View>
            <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
              <Icon name="map-marker-alt" size={14} color={P.subText} style={{ width: 25 }} />
              <View style={{ flex: 1 }}>
                <Text caption2 style={{ color: P.subText }}>Office Address</Text>
                <Text body2 bold style={{ color: P.text }}>{party.address || 'N/A'}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text subtitle2 bold style={{ color: P.text, marginBottom: 15, paddingHorizontal: 5 }}>TAX & IDENTITY</Text>
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <View style={{ flex: 1 }}>
                <Text caption2 style={{ color: P.subText }}>Aadhaar Number</Text>
                <Text body2 bold style={{ color: P.text }}>{party.aadhaar_number || 'N/A'}</Text>
              </View>
              {party.aadhaar_file_url && (
                <TouchableOpacity onPress={() => openDocument(party.aadhaar_file_url)} style={styles.fileBtn}>
                  <Icon name="file-pdf" size={14} color={P.accent} />
                  <Text caption2 bold style={{ marginLeft: 5, color: P.accent }}>VIEW</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
              <View style={{ flex: 1 }}>
                <Text caption2 style={{ color: P.subText }}>PAN Number</Text>
                <Text body2 bold style={{ color: P.text }}>{party.pan_number || 'N/A'}</Text>
              </View>
              {party.pan_file_url && (
                <TouchableOpacity onPress={() => openDocument(party.pan_file_url)} style={styles.fileBtn}>
                  <Icon name="file-pdf" size={14} color={P.accent} />
                  <Text caption2 bold style={{ marginLeft: 5, color: P.accent }}>VIEW</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        <View style={[styles.section, { marginBottom: 50 }]}>
          <Text subtitle2 bold style={{ color: P.text, marginBottom: 15, paddingHorizontal: 5 }}>SYSTEM LOGS</Text>
          <View style={styles.card}>
            <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
              <Icon name="fingerprint" size={14} color={P.subText} style={{ width: 25 }} />
              <View>
                <Text caption2 style={{ color: P.subText }}>Internal Code</Text>
                <Text body2 bold style={{ color: P.text }}>{party.party_code || 'BNCP-' + party.id}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20 },
  profileHeader: { alignItems: 'center', marginBottom: 30 },
  avatar: { width: 90, height: 90, borderRadius: 30, alignItems: 'center', justifyContent: 'center', elevation: 2 },
  tag: { paddingHorizontal: 15, paddingVertical: 5, borderRadius: 20, marginTop: 10 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  statBox: { flex: 1, backgroundColor: '#FFF', padding: 15, borderRadius: 20, alignItems: 'center', marginHorizontal: 5, elevation: 2 },
  section: { marginBottom: 25 },
  card: { backgroundColor: '#FFF', borderRadius: 20, padding: 15, elevation: 2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: P.border, justifyContent: 'space-between' },
  fileBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#FEE2E2' }
});

export default PartyDetails;
