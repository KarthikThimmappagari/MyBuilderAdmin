import React from 'react';
import { View, StyleSheet, TouchableOpacity, Linking, Dimensions, Image } from 'react-native';
import { Text, Icon } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';

const { width } = Dimensions.get('window');

const AdminReports = () => {
  const { colors } = useTheme();
  const WebAdminURL = 'https://buildncraft.in/admin/';

  const handleOpenURL = () => {
    Linking.openURL(WebAdminURL).catch((err) => console.error("Couldn't load page", err));
  };

  return (
    <AdminBaseScreen title="Reports" activeItem="reports">
      <View style={styles.container}>
        <View style={styles.contentCard}>
          <View style={styles.iconContainer}>
            <View style={styles.circle1} />
            <View style={styles.circle2} />
            <Icon name="chart-line" size={60} color="#ad262c" />
          </View>

          <Text title2 bold style={styles.title}>Detailed Reports</Text>

          <View style={styles.messageBox}>
            <Icon name="info-circle" size={16} color="#64748B" style={{ marginTop: 2 }} />
            <Text body2 style={styles.message}>
              It looks like you're trying to access reports. Please log in through the <Text bold color="#0a0341ff">Web Admin panel</Text> to view detailed analytics and summaries.
            </Text>
          </View>

          <View style={styles.urlPlaceholder}>
            <Icon name="globe" size={14} color="#94A3B8" />
            <Text caption1 style={styles.urlText}>{WebAdminURL}</Text>
          </View>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleOpenURL}
            activeOpacity={0.8}
          >
            <Text headline whiteColor bold>Open Web Admin</Text>
            <Icon name="external-link-alt" size={14} color="white" style={{ marginLeft: 10 }} />
          </TouchableOpacity>

          <Text caption2 style={styles.footerNote}>
            Use your administrator credentials to securely access full project reports.
          </Text>
        </View>
      </View>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
  },
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 30,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  iconContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  circle1: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#6C5CE710',
  },
  circle2: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#6C5CE715',
  },
  title: {
    color: '#1E293B',
    marginBottom: 15,
  },
  messageBox: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
  },
  message: {
    flex: 1,
    marginLeft: 12,
    color: '#475569',
    lineHeight: 22,
  },
  urlPlaceholder: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 30,
    width: '100%',
  },
  urlText: {
    color: '#94A3B8',
    marginLeft: 10,
    flex: 1,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0d263b',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: "#0d263b",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 20,
  },
  footerNote: {
    color: '#94A3B8',
    textAlign: 'center',
  }
});

export default AdminReports;
