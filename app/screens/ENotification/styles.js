// app/screens/ENotification/styles.js
import { StyleSheet } from 'react-native';
import { BaseColor } from '@/config';

export default StyleSheet.create({
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  sectionHeader: {
    marginTop: 24,
    marginBottom: 12,
    letterSpacing: 1,
  },
  notifItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  unreadItem: {
    backgroundColor: '#F5F9FF', // Subtle blue tint for unread
  },
  expandedItem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BaseColor.dividerColor,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  expandLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  leftColumn: {
    width: 20,
    alignItems: 'center',
    marginRight: 12,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: BaseColor.dividerColor,
    marginTop: 6,
    zIndex: 2,
  },
  unreadIndicator: {
    backgroundColor: BaseColor.primaryOrange,
    shadowColor: BaseColor.primaryOrange,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 4,
  },
  timeline: {
    position: 'absolute',
    top: 14,
    bottom: -20,
    width: 1,
    backgroundColor: BaseColor.dividerColor,
  },
  contentColumn: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  titleText: {
    flex: 1,
    marginRight: 8,
  },
  messageText: {
    lineHeight: 20,
  },
  clearButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
});
