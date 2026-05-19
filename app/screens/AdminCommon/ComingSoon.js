import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Icon } from '@/components';
import { useTheme } from '@/config';

const ComingSoon = ({ title, onBack }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Icon name="tools" size={80} color={colors.primaryLight} solid />
        <Text title1 bold style={{ marginTop: 20 }}>{title || 'Coming Soon'}</Text>
        <Text body1 grayColor style={{ textAlign: 'center', marginTop: 10, marginHorizontal: 40 }}>
          We are working hard to bring this feature to you. Stay tuned for updates!
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  }
});

export default ComingSoon;
