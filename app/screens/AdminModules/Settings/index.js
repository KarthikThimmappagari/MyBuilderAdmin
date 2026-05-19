import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
  Dimensions,
  TextInput
} from 'react-native';
import { useTheme } from '@/config';
import { Text, Icon } from '@/components';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import moment from 'moment';

const { width } = Dimensions.get('window');

const P = {
  bg: '#F8FAFC',
  primary: '#2C3E50',
  accent: '#ad262c',
  card: '#FFFFFF',
  text: '#1E293B',
  secondaryText: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
  surface: '#FFFFFF',
  inputBg: '#F1F5F9'
};

const SettingItem = ({ label, value, icon, editable = false }) => (
  <View style={styles.settingItem}>
    <View style={styles.settingIconBox}>
      <Icon name={icon} size={14} color={P.accent} />
    </View>
    <View style={{ flex: 1, marginLeft: 12 }}>
      <Text overline bold style={{ color: P.secondaryText, letterSpacing: 0.5 }}>{label.toUpperCase()}</Text>
      <Text body2 style={{ color: P.text, marginTop: 4 }}>{value || 'Not set'}</Text>
    </View>
    {editable && (
      <TouchableOpacity>
        <Icon name="pencil-alt" size={12} color={P.accent} />
      </TouchableOpacity>
    )}
  </View>
);

const SectionHeader = ({ title, icon }) => (
  <View style={styles.sectionHeader}>
    <View style={[styles.sectionIcon, { backgroundColor: P.accent + '15' }]}>
      <Icon name={icon} size={14} color={P.accent} />
    </View>
    <Text headline bold style={{ color: P.text, marginLeft: 10 }}>{title}</Text>
  </View>
);

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [settings, setSettings] = useState(null);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://buildncraft.in/api/admin/settings.php');
      const result = await response.json();
      if (result.status) {
        setSettings(result);
      }
    } catch (error) {
      console.error("Settings Fetch Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchSettings();
  };

  if (loading && !settings) {
    return (
      <AdminBaseScreen title="Settings" activeItem="settings">
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={P.accent} />
          <Text caption1 style={{ marginTop: 15, color: P.secondaryText }}>Loading configuration...</Text>
        </View>
      </AdminBaseScreen>
    );
  }

  const { company_details: cd, email_settings: es } = settings || {};

  return (
    <AdminBaseScreen title="Company Settings" activeItem="settings">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Brand Identity Section */}
        <View style={styles.card}>
          <View style={styles.brandHeader}>
            <View style={styles.logoContainer}>
              <Image source={{ uri: cd?.favicon }} style={styles.logo} resizeMode="contain" />
            </View>
            <View style={{ marginLeft: 15, flex: 1 }}>
              <Text title2 bold style={{ color: P.text }}>{cd?.company_name}</Text>
              <Text caption1 style={{ color: P.secondaryText }}>Branding & Corporate Identity</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <SectionHeader title="Company Details" icon="building" />
          <SettingItem label="Official Email" value={cd?.company_email} icon="envelope" />
          <SettingItem label="Support Phone" value={cd?.company_phone} icon="phone" />
          <SettingItem label="Last Updated" value={moment(cd?.updated_at).format('MMM Do YYYY, h:mm A')} icon="history" />
        </View>

        {/* System & Email Section */}
        <View style={styles.card}>
          <SectionHeader title="Email Configuration (SMTP)" icon="server" />
          <View style={styles.smtpGrid}>
            <View style={styles.smtpItem}>
              <Text overline bold style={{ color: P.secondaryText }}>FROM NAME</Text>
              <Text body2 bold style={{ color: P.text }}>{es?.from_name}</Text>
            </View>
            <View style={styles.smtpItem}>
              <Text overline bold style={{ color: P.secondaryText }}>HOST</Text>
              <Text body2 bold style={{ color: P.text }}>{es?.smtp_host}</Text>
            </View>
          </View>

          <View style={styles.smtpGrid}>
            <View style={styles.smtpItem}>
              <Text overline bold style={{ color: P.secondaryText }}>PORT</Text>
              <Text body2 bold style={{ color: P.text }}>{es?.smtp_port}</Text>
            </View>
            <View style={styles.smtpItem}>
              <Text overline bold style={{ color: P.secondaryText }}>ENCRYPTION</Text>
              <Text body2 bold style={{ color: P.text }}>{es?.encryption?.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <SettingItem label="Sender Address" value={es?.from_email} icon="at" />
          <SettingItem label="Reply-To" value={es?.reply_to} icon="reply" />
        </View>

        {/* Security Info */}
        {/* <View style={[styles.card, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Icon name="shield-alt" size={16} color={P.success} />
            <Text caption1 bold style={{ color: P.success, marginLeft: 10 }}>Environment Secure</Text>
          </View>
          <Text caption2 style={{ color: '#166534', marginTop: 5 }}>
            These settings govern system-wide notifications and corporate branding. Only authorized administrators can modify these parameters.
          </Text>
        </View> */}

        {/* <TouchableOpacity style={styles.updateBtn} activeOpacity={0.8}>
          <Text headline bold style={{ color: '#FFF' }}>Save Changes</Text>
        </TouchableOpacity> */}

      </ScrollView>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100
  },
  card: {
    backgroundColor: P.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: P.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10
  },
  logoContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: P.border,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10
  },
  logo: {
    width: '100%',
    height: '100%'
  },
  divider: {
    height: 1,
    backgroundColor: P.border,
    marginVertical: 20
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20
  },
  sectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20
  },
  settingIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: P.border
  },
  smtpGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15
  },
  smtpItem: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: P.border
  },
  updateBtn: {
    backgroundColor: P.accent,
    height: 55,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: P.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4
  }
});

export default AdminSettings;
