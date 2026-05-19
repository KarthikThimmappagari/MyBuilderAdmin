
import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  Image
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/config';
import { Text, Icon, SafeAreaView } from '@/components';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { Calendar } from 'react-native-calendars';

const AdminCalendar = (props) => {
  const { navigation } = props;
  const { t } = useTranslation();
  const { colors } = useTheme();

  // State
  const [loading, setLoading] = useState(false);
  const [rawEvents, setRawEvents] = useState([]);
  const [markedDates, setMarkedDates] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedEvents, setSelectedEvents] = useState([]);

  // Constants
  const API_URL = 'https://buildncraft.in/api/admin/get_calendar_events.php';

  const P = {
    bg: '#F5F7FA',
    primary: '#2C3E50',
    accent: '#34495E',
    card: '#FFFFFF',
    text: '#2C3E50',
    secondaryText: '#7F8C8D',
    border: '#E0E6ED',
    success: '#27AE60',
    successBg: '#E8F5E9',
    info: '#2980B9',
    infoBg: '#EBF5FB',
    danger: '#E74C3C',
    warning: '#F39C12'
  };

  useEffect(() => {
    fetchCalendarData();
  }, []);

  useEffect(() => {
    filterEventsForDate(selectedDate);
  }, [selectedDate, rawEvents]);

  const fetchCalendarData = async () => {
    setLoading(true);
    console.log("[DEBUG] Starting Calendar Fetch...");
    console.log("[DEBUG] URL:", API_URL);

    try {
      const startTime = Date.now();
      const response = await fetch(API_URL);
      const endTime = Date.now();

      console.log(`[DEBUG] Fetch completed in ${endTime - startTime}ms`);
      console.log("[DEBUG] Status Code:", response.status);
      console.log("[DEBUG] Status Text:", response.statusText);
      console.log("[DEBUG] Headers:", JSON.stringify(response.headers));

      const result = await response.json();
      console.log("[DEBUG] Parsed Result:", JSON.stringify(result).substring(0, 500) + "...");

      if (result.status && Array.isArray(result.data)) {
        setRawEvents(result.data);
        processMarkedDates(result.data, selectedDate);
      } else {
        console.warn('[DEBUG] Unexpected Result Structure:', result);
        processMarkedDates([], selectedDate);
      }
    } catch (error) {
      console.error('[DEBUG] Fetch Error Full Object:', error);
      console.error('[DEBUG] Fetch Error Message:', error.message);

      // Check for specific React Native network errors
      if (error.message === 'Network request failed') {
        console.log("[DEBUG] Hint: This error often means a DNS issue, an invalid SSL certificate, or no internet connection on the device/emulator.");
      }

      processMarkedDates([], selectedDate);
      Alert.alert('Network Error', 'The app could not connect to the server. Please check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const processMarkedDates = (events, currentSelected) => {
    const marks = {};

    events.forEach(event => {
      if (!event.start) return;

      const start = event.start;
      const end = event.end || event.start;

      // Iterate through dates to mark the period
      let [y, m, d] = start.split('-').map(Number);
      let startDate = new Date(y, m - 1, d);

      let [ey, em, ed] = end.split('-').map(Number);
      let endDate = new Date(ey, em - 1, ed);

      while (startDate <= endDate) {
        const dateStr = startDate.toISOString().split('T')[0];

        // Map to correct local YYYY-MM-DD
        const year = startDate.getFullYear();
        const month = String(startDate.getMonth() + 1).padStart(2, '0');
        const day = String(startDate.getDate()).padStart(2, '0');
        const formattedDate = `${year}-${month}-${day}`;

        const isStart = formattedDate === start;
        const isEnd = formattedDate === end;

        marks[formattedDate] = {
          startingDay: isStart,
          endingDay: isEnd,
          color: event.backgroundColor || P.info,
          textColor: event.textColor || '#FFFFFF',
        };

        startDate.setDate(startDate.getDate() + 1);
      }
    });

    // Handle selection highlight (Override with selection color)
    marks[currentSelected] = {
      ...(marks[currentSelected] || {}),
      startingDay: true,
      endingDay: true,
      color: P.primary,
      textColor: '#FFFFFF'
    };

    setMarkedDates(marks);
  };

  const handleDayPress = (day) => {
    const dateStr = day.dateString;
    setSelectedDate(dateStr);
    // Refresh marking with new selection
    processMarkedDates(rawEvents, dateStr);
  };

  const filterEventsForDate = (dateStr) => {
    if (!dateStr) return;

    // Find events that encompass this date
    const checkDate = new Date(dateStr).getTime();

    const relevant = rawEvents.filter(event => {
      const start = new Date(event.start).getTime();
      const end = new Date(event.end || event.start).getTime();
      return checkDate >= start && checkDate <= end;
    });

    setSelectedEvents(relevant);
  };

  const renderEventItem = ({ item }) => (
    <View style={[styles.card, { borderLeftColor: item.backgroundColor || P.info, borderLeftWidth: 4 }]}>
      <View style={styles.cardContent}>
        <View style={{ flex: 1 }}>
          <Text headline bold style={{ color: P.text }}>{item.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
            <Icon name="clock" size={12} color={P.secondaryText} style={{ marginRight: 4 }} />
            <Text caption2 style={{ color: P.secondaryText }}>
              {item.start} {item.start !== item.end ? ` - ${item.end}` : ''}
            </Text>
          </View>
          {item.extendedProps?.type && (
            <View style={[styles.badge, { backgroundColor: P.infoBg, alignSelf: 'flex-start', marginTop: 8 }]}>
              <Text caption2 style={{ color: P.info }}>{item.extendedProps.type}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <AdminBaseScreen title="Calendar" style={{ backgroundColor: P.bg }}>
      <View style={styles.container}>
        <View style={styles.calendarContainer}>
          <Calendar
            current={selectedDate}
            onDayPress={handleDayPress}
            markedDates={markedDates}
            markingType={'period'}
            theme={{
              calendarBackground: '#ffffff',
              textSectionTitleColor: '#b6c1cd',
              selectedDayBackgroundColor: P.primary,
              selectedDayTextColor: '#ffffff',
              todayTextColor: P.primary,
              dayTextColor: '#2d4150',
              textDisabledColor: '#d9e1e8',
              arrowColor: P.primary,
              monthTextColor: P.text,
              indicatorColor: P.primary,
              textDayFontWeight: '500',
              textMonthFontWeight: 'bold',
              textDayHeaderFontWeight: 'bold'
            }}
          />
        </View>

        <View style={styles.listContainer}>
          <View style={styles.listHeader}>
            <Text title3 bold style={{ color: P.text }}>Events</Text>
            <Text body2 style={{ color: P.secondaryText }}>{selectedDate}</Text>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={P.primary} style={{ marginTop: 20 }} />
          ) : (
            <FlatList
              data={selectedEvents}
              keyExtractor={(item) => item.id || Math.random().toString()}
              renderItem={renderEventItem}
              contentContainerStyle={{ paddingBottom: 20 }}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Icon name="calendar-day" size={40} color={P.border} />
                  <Text body2 style={{ color: P.secondaryText, marginTop: 10 }}>No events for this day</Text>
                </View>
              }
            />
          )}
        </View>
      </View>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  calendarContainer: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
    paddingBottom: 10,
    marginBottom: 10
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 10
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    padding: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E0E6ED'
  },
  cardContent: {
    flexDirection: 'row'
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 40
  }
});

export default AdminCalendar;
