import React, { useState } from 'react';
import {
  ScrollView,
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Modal,
  FlatList,
  Image,
  ActivityIndicator,
  RefreshControl,
  BackHandler,
  Alert
} from 'react-native';
import { useTheme, Images } from '@/config';
import { Text, Icon, SafeAreaView } from '@/components';
import { useFocusEffect } from '@react-navigation/native';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import AdminProfileHeader from '@/screens/AdminCommon/AdminProfileHeader';
import { PieChart, BarChart, LineChart } from 'react-native-chart-kit';
import ConstructionUpdates from './components/ConstructionUpdates';
import AIAnalysisCard from './components/AIAnalysisCard';
import { useDispatch, useSelector } from 'react-redux';
import { ProjectActions } from '@/actions';
import moment from 'moment';

const { width } = Dimensions.get('window');

// Modern Color Palette
const P = {
  bg: '#F8FAFC', // Sleek Slate Background
  primary: '#2C3E50',
  accent: '#6C5CE7', // Modern Purple
  card: '#FFFFFF',
  text: '#1E293B',
  secondaryText: '#64748B',
  border: '#E2E8F0',
  // Status Colors
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
  // Light variants
  successLight: '#ECFDF5',
  warningLight: '#FFFBEB',
  dangerLight: '#FEF2F2',
  infoLight: '#EFF6FF',
};

const AdminDashboard = ({ navigation }) => {
  const { colors: themeColors } = useTheme();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [dashboardData, setDashboardData] = useState(null);
  const [personalData, setPersonalData] = useState(null);
  const [loadingContent, setLoadingContent] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  const isAdmin = user?.role_id == 10 || user?.role_id == 14 || user?.party_type_id == 10 || user?.party_type_id == 14;

  const fetchData = async () => {
    try {
      if (isFirstLoad) setLoadingContent(true);

      if (isAdmin) {
        // ADMIN DASHBOARD FETCH
        const [dashRes, notifRes] = await Promise.all([
          fetch('https://buildncraft.in/api/admin/dashboard.php'),
          fetch(`https://buildncraft.in/api/get_notifications.php?login_user_id=${user?.id || user?.user_id}&app_type=admin&limit=1`)
        ]);

        const dashResult = await dashRes.json();
        const notifResult = await notifRes.json();

        if (dashResult.status) setDashboardData(dashResult);
        if (notifResult.status || notifResult.success) setUnreadCount(notifResult.unread_count || 0);
      } else {
        // PERSONAL DASHBOARD FETCH FOR OTHER ROLES (STAFF, ETC)
        const userId = user?.id || user?.user_id || '';
        const partyId = user?.party_id || '';

        const [persRes, notifRes] = await Promise.all([
          fetch(`https://buildncraft.in/api/admin/personal_dashboard.php?user_id=${userId}&party_id=${partyId}`),
          fetch(`https://buildncraft.in/api/get_notifications.php?login_user_id=${userId}&app_type=admin&limit=1`)
        ]);

        const persResult = await persRes.json();
        const notifResult = await notifRes.json();

        if (persResult.status) setPersonalData(persResult);
        if (notifResult.status || notifResult.success) setUnreadCount(notifResult.unread_count || 0);
      }

      setIsFirstLoad(false);

    } catch (error) {
      console.error("Dashboard Fetch Error:", error);
    } finally {
      setLoadingContent(false);
      setRefreshing(false);
    }
  };

  const formatCurrency = (val) => {
    const num = parseFloat(val) || 0;
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
    return `₹${num.toLocaleString()}`;
  };

  const StatBox = ({ title, value, icon, color, bg, onPress }) => (
    <TouchableOpacity
      style={[styles.statBox, { backgroundColor: bg || '#FFF' }]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.iconBox, { backgroundColor: color + '15' }]}>
        <Icon name={icon} size={20} color={color} />
      </View>
      <View style={{ marginTop: 12 }}>
        <Text title3 bold style={{ color: P.text }}>{value ?? 0}</Text>
        <Text overline bold style={{ color: P.secondaryText, marginTop: 4 }}>{title.toUpperCase()}</Text>
      </View>
    </TouchableOpacity>
  );

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        Alert.alert('Exit App', 'Are you sure you want to exit?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'YES', onPress: () => BackHandler.exitApp() },
        ], { cancelable: false });
        return true;
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);

      fetchData();
      dispatch(ProjectActions.getProjects({
        user_id: user?.id || user?.user_id,
        role_name: user?.role_name || user?.role || (user?.role_id == 14 ? 'Project Manager' : (isAdmin ? 'Admin' : 'Staff'))
      }));

      return () => backHandler.remove();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const renderPersonalDashboard = () => {
    if (!personalData) return null;
    const { task_summary, todo_summary, my_projects, recent_activities } = personalData;

    console.log("task_summary", task_summary);
    console.log("todo_summary", todo_summary);
    console.log("my_projects", my_projects);
    console.log("recent_activities", recent_activities);



    return (
      <View>
        {/* Minimal Stats */}
        <View style={styles.quickStatsRow}>
          <StatBox
            title="My Tasks"
            value={task_summary?.total || 0}
            icon="tasks"
            color={P.info}
            bg="#FFF"
            onPress={() => navigation.navigate('AdminTasks')}
          />
          <StatBox title="My Projects" value={my_projects?.length || 0} icon="building" color={P.accent} bg="#FFF" />
          <StatBox
            title="To-dos"
            value={todo_summary?.total || 0}
            icon="check-square"
            color={P.success}
            bg="#FFF"
            onPress={() => navigation.navigate('AdminToDo')}
          />
          <StatBox title="Documents" value={personalData?.documents || 0} icon="file-alt" color={P.warning} bg="#FFF" />
        </View>

        {/* Recent Activity Mini Widget */}
        {recent_activities && recent_activities.length > 0 && (
          <View style={styles.widgetCard}>
            <Text headline bold style={{ color: P.text, marginBottom: 15 }}>My Recent Work</Text>
            {recent_activities.slice(0, 5).map((act, i) => (
              <View key={act.id + '-' + i} style={[styles.activityItem, i === Math.min(recent_activities.length, 5) - 1 && { borderBottomWidth: 0 }]}>
                <View style={[styles.activityIcon, { backgroundColor: act.type === 'task' ? P.infoLight : P.warningLight }]}>
                  <Icon name={act.type === 'task' ? 'tasks' : 'sticky-note'} size={14} color={act.type === 'task' ? P.info : P.warning} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text subhead bold style={{ color: P.text }}>{act.title || act.name}</Text>
                  <Text caption1 style={{ color: P.secondaryText }}>{act.created_at ? moment(act.created_at).fromNow() : 'Recently'}</Text>
                </View>
                {act.status && (
                  <View style={[styles.statusPill, { backgroundColor: act.status === 'completed' ? P.successLight : P.warningLight }]}>
                    <Text overline bold style={{ color: act.status === 'completed' ? P.success : P.warning }}>{act.status?.replace('_', ' ')}</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Action Button for To-dos */}
        <TouchableOpacity
          style={[styles.widgetCard, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}
          onPress={() => navigation.navigate('AdminToDo')}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.iconCircle, { backgroundColor: P.success + '15' }]}>
              <Icon name="check-square" size={16} color={P.success} />
            </View>
            <View style={{ marginLeft: 15 }}>
              <Text headline bold style={{ color: P.text }}>Manage Tasks</Text>
              <Text caption1 style={{ color: P.secondaryText }}>Check your daily to-dos</Text>
            </View>
          </View>
          <Icon name="chevron-right" size={14} color={P.secondaryText} />
        </TouchableOpacity>

        {/* Minimal Information Card */}
        <View style={[styles.widgetCard, { backgroundColor: P.info + '10', borderColor: P.info + '20' }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Icon name="info-circle" size={18} color={P.info} />
            <Text headline bold style={{ color: P.text, marginLeft: 10 }}>Personal Summary</Text>
          </View>
          <Text caption1 style={{ color: P.secondaryText, marginTop: 10, lineHeight: 18 }}>
            This dashboard tracks your assigned tasks, project involvements, and recent updates.
          </Text>
        </View>
      </View>
    );
  };

  // Chart Config
  const chartConfig = {
    backgroundGradientFrom: "#FFFFFF",
    backgroundGradientTo: "#FFFFFF",
    color: (opacity = 1) => `rgba(108, 92, 231, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.6,
    useShadowColorFromDataset: false,
    labelColor: () => '#64748B',
    decimalPlaces: 0,
    propsForLabels: {
      fontSize: 10
    }
  };

  const getGreeting = () => {
    const hour = moment().hour();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Custom Header Redesign
  const renderHeader = () => {
    const greeting = getGreeting();
    const role = (user?.role_name || user?.role || (user?.role_id == 14 ? 'Project Manager' : (isAdmin ? 'Administrator' : 'Staff'))).trim();

    return (
      <View style={styles.welcomeCard}>
        <View style={styles.welcomeRow}>
          <View style={styles.welcomeInfo}>
            <Text overline bold style={{ color: P.accent, letterSpacing: 1 }}>
              {greeting.toUpperCase()}
            </Text>
            <Text title2 bold style={{ color: P.text, marginTop: 4 }}>
              {user?.first_name} {user?.last_name}
            </Text>
            <View style={styles.designationRow}>
              <View style={styles.badgeDot} />
              <Text caption1 bold style={{ color: P.secondaryText }}>
                {role}
              </Text>
            </View>
          </View>
          <View style={styles.illustrationContainer}>
            <Image
              source={Images.construction_welcome}
              style={styles.welcomeIllustration}
              resizeMode="contain"
            />
          </View>
        </View>

        <View style={styles.welcomeDivider} />

        <View style={styles.welcomeFooter}>
          <View style={styles.footerItem}>
            <Icon name="calendar-check" size={14} color={P.secondaryText} />
            <Text caption2 style={styles.footerText}>
              {moment().format('ddd, MMM Do YYYY')}
            </Text>
          </View>
          <View style={styles.footerItem}>
            <Icon name="clock" size={14} color={P.secondaryText} />
            <Text caption2 style={styles.footerText}>
              Last login: Just now
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderRightHeader = () => {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 15 }}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('ENotification')}>
          <Icon name="bell" size={20} color={P.text} />
          {unreadCount > 0 && (
            <View style={[styles.notificationBadge, { backgroundColor: P.danger }]}>
              <Text style={{ color: '#FFF', fontSize: 8, fontWeight: 'bold' }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
        <AdminProfileHeader />
      </View>
    );
  };


  const renderQuickStats = () => {
    if (!dashboardData?.counts) return null;
    const { counts } = dashboardData;
    return (
      <View style={styles.quickStatsRow}>
        <StatBox title="Projects" value={counts.projects} icon="building" color={P.info} bg="#FFF" />
        <StatBox title="Users" value={counts.users} icon="users" color={P.accent} bg="#FFF" />
        <StatBox title="Tasks" value={counts.tasks} icon="tasks" color={P.success} bg="#FFF" />
        <StatBox title="Clients" value={counts.customers} icon="user-tie" color={P.warning} bg="#FFF" />
      </View>
    );
  };

  const renderFinancialOverview = () => {
    if (!dashboardData?.project_stats) return null;
    const { project_stats: ps } = dashboardData;
    const paid = parseFloat(ps.total_paid) || 0;
    const budget = parseFloat(ps.total_budget) || 1; // Avoid division by zero
    const percent = Math.min(Math.round((paid / budget) * 100), 100);

    return (
      <View style={styles.widgetCard}>
        <Text headline bold style={{ color: P.text, marginBottom: 15 }}>Financial Overview</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
          <View>
            <Text caption2 style={{ color: P.secondaryText }}>Total Budgeted</Text>
            <Text headline bold style={{ color: P.text }}>{formatCurrency(ps.total_budget)}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text caption2 style={{ color: P.secondaryText }}>Amount Received</Text>
            <Text headline bold style={{ color: P.success }}>{formatCurrency(ps.total_paid)}</Text>
          </View>
        </View>
        <View style={styles.progressContainer}>
          <View style={[styles.progressFill, {
            width: `${percent}%`,
            backgroundColor: P.success
          }]} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
          <Text overline bold style={{ color: P.secondaryText }}>{percent}% COLLECTED</Text>
          <Text overline bold style={{ color: P.danger }}>{formatCurrency(ps.pending_budget)} PENDING</Text>
        </View>
      </View>
    );
  };

  const renderMonthlyTrend = () => {
    if (!dashboardData?.monthly_trend || dashboardData.monthly_trend.length === 0) return null;
    const trend = dashboardData.monthly_trend;
    return (
      <View style={styles.widgetCard}>
        <Text headline bold style={{ color: P.text, marginBottom: 15 }}>Budget vs Actual Trend</Text>
        <BarChart
          data={{
            labels: trend.map(t => t.label),
            datasets: [
              {
                data: trend.map(t => (parseFloat(t.actual) || 0) / 1000),
                colors: trend.map((t, i) => (opacity = 1) => {
                  const actual = parseFloat(t.actual) || 0;
                  const budgeted = parseFloat(t.budgeted) || 0;
                  // Color coding: Green if on/under budget, Red if over budget
                  return actual > budgeted
                    ? `rgba(239, 68, 68, ${opacity})`
                    : `rgba(16, 185, 129, ${opacity})`;
                })
              }
            ]
          }}
          width={width - 80}
          height={200}
          chartConfig={{
            ...chartConfig,
            backgroundGradientFrom: "#fff",
            backgroundGradientTo: "#fff",
            color: (opacity = 1) => `rgba(108, 92, 231, ${opacity})`,
            barPercentage: 0.7,
            fillShadowGradient: P.accent,
            fillShadowGradientOpacity: 1,
          }}
          verticalLabelRotation={0}
          fromZero
          showValuesOnTopOfBars
          flatColor={true}
          withCustomBarColorFromData={true}
        />
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 15 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: P.success, marginRight: 5 }} />
            <Text caption2 style={{ color: P.secondaryText }}>Within Budget</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: P.danger, marginRight: 5 }} />
            <Text caption2 style={{ color: P.secondaryText }}>Over Budget</Text>
          </View>
        </View>
        <Text caption2 style={{ color: P.secondaryText, textAlign: 'center', marginTop: 5 }}>Values in Thousands (₹)</Text>
      </View>
    );
  };

  const renderLeadsBreakdown = () => {
    if (!dashboardData?.leads_summary?.breakdown) return null;
    const { leads_summary: ls } = dashboardData;
    return (
      <View style={styles.widgetCard}>
        <Text headline bold style={{ color: P.text, marginBottom: 15 }}>Leads Breakdown</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {[
            { label: 'Follow up', val: ls.breakdown.followup, color: P.info },
            { label: 'Converted', val: ls.breakdown.converted, color: P.success },
            { label: 'Not Interested', val: ls.breakdown.not_interested, color: P.secondaryText },
            { label: 'Fake', val: ls.breakdown.fake, color: P.danger },
          ].map((item, idx) => (
            <View key={idx} style={styles.leadStatBox}>
              <View style={[styles.leadDot, { backgroundColor: item.color }]} />
              <View>
                <Text caption2 style={{ color: P.secondaryText }}>{item.label}</Text>
                <Text subhead bold style={{ color: P.text }}>{item.val || 0}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderRecentActivity = () => {
    if (!dashboardData?.recent_activities) return null;
    const activities = dashboardData.recent_activities.slice(0, 5);
    if (activities.length === 0) return null;

    return (
      <View style={styles.widgetCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
          <Text headline bold style={{ color: P.text }}>Recent Activity</Text>
          {/* <TouchableOpacity onPress={() => navigation.navigate('FActivity')}>
            <Text caption1 bold style={{ color: P.accent }}>View All</Text>
          </TouchableOpacity> */}
        </View>
        {activities.map((act, i) => (
          <View key={act.id + '-' + i} style={[styles.activityItem, i === activities.length - 1 && { borderBottomWidth: 0 }]}>
            <View style={[styles.activityIcon, { backgroundColor: act.type === 'task' ? P.infoLight : P.warningLight }]}>
              <Icon name={act.type === 'task' ? 'tasks' : 'sticky-note'} size={14} color={act.type === 'task' ? P.info : P.warning} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text subhead bold style={{ color: P.text }}>{act.title}</Text>
              <Text caption1 style={{ color: P.secondaryText }}>{act.created_at ? moment(act.created_at).fromNow() : 'Recently'} • {act.type?.toUpperCase()}</Text>
            </View>
            <View style={[styles.statusPill, { backgroundColor: act.status === 'completed' ? P.successLight : P.warningLight }]}>
              <Text overline bold style={{ color: act.status === 'completed' ? P.success : P.warning }}>{act.status?.replace('_', ' ')}</Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  if (loadingContent && !dashboardData) {
    return (
      <AdminBaseScreen style={{ backgroundColor: P.bg }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={P.accent} />
          <Text subhead style={{ color: P.secondaryText, marginTop: 15 }}>Gathering Analytics...</Text>
        </View>
      </AdminBaseScreen>
    );
  }

  return (
    <AdminBaseScreen
      title=""
      renderTitle={() => null}
      renderRight={renderRightHeader}
      activeItem="dashboard"
      style={{ backgroundColor: P.bg }}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {renderHeader()}
        {isAdmin ? (
          <>
            {renderQuickStats()}

            {/* <AIAnalysisCard dashboardData={dashboardData} /> */}

            {renderFinancialOverview()}

            {/* Task & Todo Distribution */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
              <View style={[styles.widgetCard, { width: '100%', alignItems: 'center' }]}>
                <Text headline bold style={{ color: P.text, alignSelf: 'flex-start', marginBottom: 10 }}>Overall Progress</Text>
                {dashboardData?.task_summary ? (
                  <PieChart
                    data={[
                      { name: "Done", population: dashboardData.task_summary.completed || 0, color: P.success, legendFontColor: P.secondaryText, legendFontSize: 11 },
                      { name: "Live", population: dashboardData.task_summary.in_progress || 0, color: P.info, legendFontColor: P.secondaryText, legendFontSize: 11 },
                      { name: "Delay", population: dashboardData.task_summary.delayed || 0, color: P.danger, legendFontColor: P.secondaryText, legendFontSize: 11 },
                      { name: "New", population: dashboardData.task_summary.not_started || 0, color: '#E2E8F0', legendFontColor: P.secondaryText, legendFontSize: 11 },
                    ]}
                    width={width - 80}
                    height={160}
                    chartConfig={chartConfig}
                    accessor={"population"}
                    backgroundColor={"transparent"}
                    paddingLeft={"10"}
                    center={[10, 0]}
                    absolute
                  />
                ) : (
                  <Text caption1 style={{ color: P.secondaryText }}>No task data available</Text>
                )}
              </View>
            </View>

            {renderMonthlyTrend()}

            {renderLeadsBreakdown()}

            {/* Material Usage Update Tracks */}
            {dashboardData?.material_usage && dashboardData.material_usage.length > 0 && (
              <View style={styles.widgetCard}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                  <Text headline bold style={{ color: P.text }}>Material Consumption</Text>
                </View>

                {/* Horizontal Bar Chart for Top Materials */}
                <View style={{ marginBottom: 20 }}>
                  <BarChart
                    data={{
                      labels: dashboardData.material_usage.slice(0, 5).map(m => m.name.split(' ')[0]),
                      datasets: [{
                        data: dashboardData.material_usage.slice(0, 5).map(m => parseFloat(m.total_quantity) || 0),
                        colors: [
                          (opacity = 1) => `rgba(108, 92, 231, ${opacity})`, // Purple
                          (opacity = 1) => `rgba(16, 185, 129, ${opacity})`, // Green
                          (opacity = 1) => `rgba(245, 158, 11, ${opacity})`, // Amber
                          (opacity = 1) => `rgba(59, 130, 246, ${opacity})`, // Blue
                          (opacity = 1) => `rgba(239, 68, 68, ${opacity})`, // Red
                        ]
                      }]
                    }}
                    width={width - 80}
                    height={180}
                    chartConfig={{
                      ...chartConfig,
                      backgroundGradientFrom: "#fff",
                      backgroundGradientTo: "#fff",
                      color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                      barPercentage: 0.7,
                    }}
                    verticalLabelRotation={0}
                    fromZero
                    style={{ marginLeft: -10 }}
                    showValuesOnTopOfBars
                    flatColor={true}
                    withCustomBarColorFromData={true}
                  />
                </View>

                <View style={styles.materialUpdateHeader}>
                  <Text overline bold style={{ color: P.secondaryText }}>LATEST USAGE TRACKS</Text>
                </View>

                {dashboardData.material_usage.map((item, idx) => (
                  <View key={idx} style={styles.materialTrackItem}>
                    <View style={[styles.materialIconCircle, { backgroundColor: P.accent + '10' }]}>
                      <Icon name="fill-drip" size={14} color={P.accent} />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text subhead bold style={{ color: P.text }}>{item.name}</Text>
                        <Text subhead bold style={{ color: P.accent }}>{item.total_quantity} {item.unit}</Text>
                      </View>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                        <Text caption2 style={{ color: P.secondaryText }}>Average Impact</Text>
                        <Text caption2 bold style={{ color: P.info }}>{parseFloat(item.per_sqft).toFixed(5)} /sqft</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {renderRecentActivity()}
          </>
        ) : (
          renderPersonalDashboard()
        )}
      </ScrollView>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    marginBottom: 20
  },
  welcomeCard: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 24,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: P.border,
    shadowColor: P.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 8,
    overflow: 'hidden'
  },
  welcomeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  welcomeInfo: {
    flex: 1
  },
  designationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: P.success,
    marginRight: 8
  },
  welcomeAvatarContainer: {
    position: 'relative'
  },
  illustrationContainer: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeIllustration: {
    width: '100%',
    height: '100%',
  },
  largeAvatar: {
    width: 60,
    height: 60,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#F1F5F9'
  },
  activeStatusIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: P.success,
    borderWidth: 2,
    borderColor: '#FFF'
  },
  welcomeDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 16
  },
  welcomeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  footerText: {
    color: P.secondaryText,
    marginLeft: 6
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: P.border,
  },
  notificationBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: P.danger,
    borderWidth: 1.5,
    borderColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'white',
    // borderWidth: 1,
    borderColor: P.border,
    overflow: 'hidden',
    padding: 5
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center'
  },
  quickStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  statBox: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: P.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  widgetCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: P.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2
  },
  progressContainer: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    borderRadius: 4
  },
  leadStatBox: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15
  },
  leadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  attRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  materialUpdateHeader: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 10
  },
  materialTrackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  materialIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center'
  }
});


export default AdminDashboard;

