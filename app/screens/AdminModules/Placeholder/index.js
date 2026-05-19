import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';

const AdminPlaceholder = ({ route }) => {
  const { colors } = useTheme();
  // Get title from params or route name
  const title = route.params?.title || route.name.replace('Admin', '');

  // Determine active item ID for the menu
  let activeId = route.name.replace('Admin', '').toLowerCase();
  if (route.name === 'AdminBackups') activeId = 'backup';
  if (route.name === 'AdminBusinessCard') activeId = 'business_card';

  return (
    <AdminBaseScreen title={title} activeItem={activeId}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.content}>
          <Text title1 bold style={{ marginBottom: 10, color: colors.text }}>
            {title}
          </Text>
          <Text body1 grayColor style={{ textAlign: 'center' }}>
            This module is coming soon.
          </Text>
        </View>
      </View>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
    alignItems: 'center',
  },
});

export default AdminPlaceholder;
