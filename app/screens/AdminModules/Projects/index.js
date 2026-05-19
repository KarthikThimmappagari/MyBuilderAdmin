import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Dimensions, Image, StatusBar } from 'react-native';
import { Text, Icon, SafeAreaView, TextInput } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import { ProjectActions } from '@/actions';
import { RefreshControl, FlatList } from 'react-native';
import moment from 'moment';

const { width } = Dimensions.get('window');

// Modern Color Palette (Matching Login & Dashboard)
const P = {
  bg: '#F5F7FA', // Soft gray-blue background
  surface: '#FFFFFF',
  primary: '#2C3E50', // Brand Navy
  accent: '#E74C3C', // Brand Red
  text: '#2C3E50',
  subText: '#7F8C8D',
  border: '#E0E6ED',
  success: '#27AE60',
  warning: '#F39C12',
  info: '#3498DB',
  cardShadow: 'rgba(0,0,0,0.05)',
};

const AdminProjects = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { permissions: rolesPermissions } = useSelector((state) => state.role);
  const userRolePermissions = user ? rolesPermissions[user?.role_id] : null;

  const isSuperAdmin = user?.role_id == 10;

  const checkPerm = (module, action = 'view') => {
    if (isSuperAdmin) return true;
    if (!userRolePermissions) return true;

    let apiModule = module;
    const mappings = {
      'projects': 'projects',
      'tasks': 'tasks_menu',
      'attendance': 'attendance_menu'
    };

    if (mappings[module]) apiModule = mappings[module];

    let perms = userRolePermissions.module_permissions?.[apiModule];
    if (!perms) perms = userRolePermissions.module_permissions?.[module];
    if (!perms && !module.endsWith('_menu')) {
      perms = userRolePermissions.module_permissions?.[`${module}_menu`];
    }

    if (perms && perms[action] === true) {
      return true;
    }
    return false;
  };

  const { list: projects, summary, loading } = useSelector(state => state.project);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const filters = ['All', 'Ongoing', 'Completed', 'On Hold'];
  console.log("projects", projects);

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.project_address?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'All' || p.status?.toLowerCase() === activeFilter.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  React.useEffect(() => {
    dispatch(ProjectActions.getProjects({
      user_id: user?.id || user?.user_id,
      role_name: user?.role_name || user?.role || (user?.role_id == 14 ? 'Project Manager' : (isSuperAdmin ? 'Admin' : 'Staff'))
    }));
  }, []);

  const onRefresh = React.useCallback(() => {
    dispatch(ProjectActions.getProjects({
      user_id: user?.id || user?.user_id,
      role_name: user?.role_name || user?.role || (user?.role_id == 14 ? 'Project Manager' : (isSuperAdmin ? 'Admin' : 'Staff'))
    }));
  }, [user]);

  const [projectProgressMap, setProjectProgressMap] = useState({});

  React.useEffect(() => {
    if (projects.length > 0) {
      fetchAllProjectsProgress();
    }
  }, [projects]);

  const fetchAllProjectsProgress = async () => {
    const progressData = {};
    const fetchPromises = projects.map(async (p) => {
      try {
        const response = await fetch(`https://buildncraft.in/api/admin/projects/tasks.php?project_id=${p.id}`);
        const result = await response.json();
        if (result.status && result.summary) {
          const { completed, total } = result.summary;
          const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
          progressData[p.id] = percentage;
        } else {
          progressData[p.id] = parseInt(p.project_progress) || 0;
        }
      } catch (error) {
        console.error(`Error fetching progress for project ${p.id}:`, error);
        progressData[p.id] = parseInt(p.project_progress) || 0;
      }
    });

    await Promise.all(fetchPromises);
    setProjectProgressMap(prev => ({ ...prev, ...progressData }));
  };

  const stats = [
    { id: 'total', title: 'Total Projects', count: summary?.total || 0, icon: 'building', color: P.primary, bg: '#F1F5F9' },
    { id: 'active', title: 'Active Sites', count: summary?.active || 0, icon: 'hard-hat', color: P.info, bg: '#EBF5FB' },
    { id: 'completed', title: 'Completed', count: summary?.completed || 0, icon: 'check-double', color: P.success, bg: '#E9F7EF' },
  ];

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'ongoing': return P.info;
      case 'completed': return P.success;
      case 'on hold': return P.warning;
      default: return P.subText;
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <Text title2 bold style={{ color: P.text }}>Projects</Text>
        <Text caption1 style={{ color: P.subText }}>Manage your construction sites</Text>
      </View>
      {checkPerm('projects', 'add') && (
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('CreateProject')}
        >
          <Icon name="plus" size={14} color="#FFF" />
          <Text caption1 bold style={{ color: '#FFF', marginLeft: 6 }}>New Project</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderStats = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 10 }}
      style={{ marginBottom: 10 }}
    >
      {stats.map((stat, index) => (
        <View
          key={index}
          style={[styles.statCard, { backgroundColor: stat.bg }]}
        >
          <View style={[styles.iconCircle, { backgroundColor: 'white' }]}>
            <Icon name={stat.icon} size={16} color={stat.color} />
          </View>
          <View>
            <Text title3 bold style={{ color: P.text }}>{stat.count}</Text>
            <Text overline bold style={{ color: P.subText }}>{stat.title.toUpperCase()}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchWrapper}>
        <Icon name="search" size={16} color={P.subText} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or location..."
          placeholderTextColor={P.subText}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
      <TouchableOpacity style={styles.filterBtn}>
        <Icon name="filter" size={16} color={P.text} />
      </TouchableOpacity>
    </View>
  );

  const renderFilters = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, marginBottom: 15 }}>
      {filters.map((filter, index) => (
        <TouchableOpacity
          key={index}
          style={[styles.filterChip, activeFilter === filter && styles.filterChipActive]}
          onPress={() => setActiveFilter(filter)}
        >
          <Text caption2 style={{ color: activeFilter === filter ? '#FFF' : P.subText, fontWeight: activeFilter === filter ? '600' : '400' }}>
            {filter}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  return (
    <AdminBaseScreen
      title="Projects Dashboard"
      renderTitle={() => null} // Custom header used
      style={{ backgroundColor: P.bg }}
    >
      <StatusBar barStyle="dark-content" backgroundColor={P.bg} />
      <View style={{ flex: 1, backgroundColor: P.bg }}>
        {renderHeader()}

        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} />}
        >
          {renderStats()}
          {renderSearchBar()}
          {renderFilters()}

          <View style={{ paddingHorizontal: 20 }}>
            {filteredProjects.length === 0 ? (
              <View style={{ alignItems: 'center', marginTop: 40, opacity: 0.5 }}>
                <Icon name="folder-open" size={50} color={P.border} />
                <Text body2 style={{ color: P.subText, marginTop: 15 }}>No projects found</Text>
              </View>
            ) : filteredProjects.map((project, index) => (
              <TouchableOpacity
                key={index}
                style={styles.projectCard}
                onPress={() => navigation.navigate('AdminProjectDetails', { project })}
                activeOpacity={0.9}
              >
                <View style={[styles.statusTag, { backgroundColor: getStatusColor(project.status) + '20' }]}>
                  <Text caption2 bold style={{ color: getStatusColor(project.status), fontSize: 10 }}>{project.status?.toUpperCase() || 'N/A'}</Text>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <View style={styles.projectIcon}>
                    <Icon name="building" size={24} color={P.info} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text headline bold style={{ color: P.text }}>{project.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                      <Icon name="map-marker-alt" size={10} color={P.subText} />
                      <Text caption2 style={{ color: P.subText, marginLeft: 4 }}>{project.project_address}</Text>
                    </View>
                  </View>
                </View>

                <View style={{ marginBottom: 15 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                    <Text caption2 style={{ color: P.subText }}>Progress</Text>
                    <Text caption2 bold style={{ color: P.text }}>{projectProgressMap[project.id] ?? (project.project_progress || 0)}%</Text>
                  </View>
                  <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${projectProgressMap[project.id] ?? (project.project_progress || 0)}%`, backgroundColor: getStatusColor(project.status) }]} />
                  </View>
                </View>
                {(() => {
                  let daysLeft = 'None';
                  if (project.end_date && project.end_date !== '0000-00-00') {
                    const today = moment().startOf('day');
                    const end = moment(project.end_date).startOf('day');
                    const diff = end.diff(today, 'days');
                    daysLeft = diff > 0 ? `${diff} days` : (diff === 0 ? 'Today' : 'Overdue');
                  }
                  return (
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Icon name="clock" size={10} color={P.subText} />
                        <Text caption2 style={{ color: P.subText, marginLeft: 4 }}>Time Left</Text>
                      </View>
                      <Text caption2 bold style={{ color: daysLeft !== 'None' ? P.warning : P.subText }}>
                        {daysLeft}
                      </Text>
                    </View>
                  );
                })()}

                <View style={styles.divider} />

                <View style={styles.cardFooter}>
                  <View>
                    <Text caption2 style={{ color: P.subText }}>Budget</Text>
                    <Text caption1 bold style={{ color: P.text }}>₹{parseFloat(project.project_budget || 0).toLocaleString()}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text caption2 style={{ color: P.subText }}>Client</Text>
                    <Text caption1 bold style={{ color: P.accent }}>{project.client_name}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: P.primary,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 25, // Pill shape
    shadowColor: P.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3
  },
  statCard: {
    minWidth: 140,
    padding: 15,
    borderRadius: 16,
    marginRight: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)'
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    marginTop: 10
  },
  searchWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 46,
    borderWidth: 1,
    borderColor: P.border,
    marginRight: 10
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: P.text,
    fontSize: 14,
    paddingVertical: 0
  },
  filterBtn: {
    width: 46,
    height: 46,
    backgroundColor: '#FFF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: P.border
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: P.border,
    marginRight: 10
  },
  filterChipActive: {
    backgroundColor: P.primary,
    borderColor: P.primary
  },
  projectCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: P.border,
    position: 'relative'
  },
  projectIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#F0F3F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15
  },
  statusTag: {
    position: 'absolute',
    top: 20,
    right: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#F0F3F6',
    borderRadius: 3,
    width: '100%'
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F3F6',
    marginVertical: 15
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  }
});

export default AdminProjects;
