// app/screens/ENotification/index.js
import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl, View, TouchableOpacity, LayoutAnimation, Platform, UIManager } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { BaseStyle, useTheme, BaseColor } from '@/config';
import { SafeAreaView, Header, Icon, Text } from '@/components';
import { NotificationActions } from '@/actions';
import moment from 'moment';
import styles from './styles';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ENotification = ({ navigation }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const userId = user?.login_user_id || user?.user_id;
  const notifications = useSelector(state => state.notification.notifications);
  const unreadCount = useSelector(state => state.notification.unreadCount);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    onRefresh();
  }, []);

  // If we open the page and there are no unread items but count > 0, sync it
  useEffect(() => {
    if (notifications.length > 0 && unreadCount > 0) {
      const actualUnread = notifications.filter(n => !n.is_read).length;
      if (actualUnread === 0) {
        dispatch({ type: 'MARK_AS_READ_LOCAL', payload: { markAll: true } });
      }
    }
  }, [notifications, unreadCount]);

  const onRefresh = () => {
    if (userId) {
      setRefreshing(true);
      dispatch(NotificationActions.fetchNotifications(userId)).finally(() => {
        setRefreshing(false);
      });
    }
  };

  const onMarkAllRead = () => {
    if (userId) {
      dispatch(NotificationActions.markAsRead(userId, null, true));
    }
  };

  const toggleExpand = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(expandedId === id ? null : id);
  };

  // Group notifications by date
  const groupedNotifications = useMemo(() => {
    const groups = [];
    const sorted = [...notifications].sort((a, b) => moment(b.created_at).diff(moment(a.created_at)));

    sorted.forEach(notif => {
      const dateLabel = moment(notif.created_at).calendar(null, {
        sameDay: '[Today]',
        lastDay: '[Yesterday]',
        lastWeek: 'MMMM D, YYYY',
        sameElse: 'MMMM D, YYYY'
      });

      let group = groups.find(g => g.title === dateLabel);
      if (!group) {
        group = { title: dateLabel, data: [] };
        groups.push(group);
      }
      group.data.push(notif);
    });
    return groups;
  }, [notifications]);

  const renderItem = ({ item, index, sectionIndex }) => {
    const isUnread = (item.is_read == 0 || item.is_read === false || item.is_read === '0') && item.status !== 'read';
    const isExpanded = expandedId === item.id;
    const message = item.message || item.body || '';
    const isLongContent = message.length > 80;

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          if (isUnread) dispatch(NotificationActions.markAsRead(userId, item.id));
          if (isLongContent) toggleExpand(item.id);
        }}
        key={item.id}
        style={[
          styles.notifItem,
          isUnread && styles.unreadItem,
          isExpanded && styles.expandedItem
        ]}
      >
        <View style={styles.leftColumn}>
          <View style={[styles.indicator, isUnread && styles.unreadIndicator]} />
          {index < groupedNotifications[sectionIndex].data.length - 1 && <View style={styles.timeline} />}
        </View>

        <View style={styles.contentColumn}>
          <View style={styles.headerRow}>
            <Text headline bold={isUnread} style={styles.titleText}>{item.title}</Text>
            <Text caption2 grayColor>{moment(item.created_at).fromNow()}</Text>
          </View>

          <Text
            body2
            grayColor={!isUnread}
            style={styles.messageText}
            numberOfLines={isExpanded ? undefined : 2}
          >
            {message}
          </Text>

          {isLongContent && (
            <View style={styles.expandLabelContainer}>
              <Text caption2 accentColor bold>
                {isExpanded ? 'Show Less' : 'Read More'}
              </Text>
              <Icon
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={10}
                color={BaseColor.primaryBlue}
                style={{ marginLeft: 4 }}
              />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[BaseStyle.safeAreaView]} edges={['right', 'top', 'left']}>
      <Header
        title={t('notification')}
        renderLeft={() => <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />}
        renderRight={() => (
          <TouchableOpacity onPress={onMarkAllRead} style={styles.clearButton}>
            <Text caption1 bold accentColor>MARK ALL AS READ</Text>
          </TouchableOpacity>
        )}
        onPressLeft={() => navigation.goBack()}
      />

      <FlatList
        contentContainerStyle={styles.listContent}
        data={groupedNotifications}
        keyExtractor={(item) => item.title}
        refreshControl={
          <RefreshControl colors={[colors.primary]} tintColor={colors.primary} refreshing={refreshing} onRefresh={onRefresh} />
        }
        renderItem={({ item, index: sectionIndex }) => (
          <View key={item.title}>
            <Text caption1 bold grayColor style={styles.sectionHeader}>{item.title.toUpperCase()}</Text>
            {item.data.map((notif, index) => renderItem({ item: notif, index, sectionIndex }))}
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Icon name="bell-slash" size={48} color={BaseColor.dividerColor} />
            <Text body1 grayColor style={{ marginTop: 16 }}>{t('no_notifications')}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

export default ENotification;
