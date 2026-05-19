import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Alert,
  Platform,
  Image,
  PermissionsAndroid
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { BaseStyle, useTheme } from '@/config';
import { Text, Icon, Button, SafeAreaView } from '@/components';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useSelector, useDispatch } from 'react-redux';
import { ProjectActions } from '@/actions';
import { Calendar } from 'react-native-calendars';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import DocumentPicker, { types } from 'react-native-document-picker';

const AdminTasks = (props) => {
  const { navigation } = props;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { permissions: rolesPermissions } = useSelector((state) => state.role);
  const userRolePermissions = user ? rolesPermissions[user?.role_id] : null;

  const isSuperAdmin = user?.role_id == 10;

  const checkPerm = (module, action = 'view') => {
    if (isSuperAdmin) return true;
    if (!userRolePermissions) return true;

    const modulePerms = userRolePermissions.module_permissions?.[module];
    if (modulePerms && modulePerms[action]) {
      return true;
    }
    return false;
  };
  const { list: projects } = useSelector((state) => state.project);

  // Layout & UI State
  const [loading, setLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // all, not_started, in_progress, completed

  // New State for Details
  const [selectedTask, setSelectedTask] = useState(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    id: null,
    title: '',
    description: '',
    status: 'not_started',
    start_date: new Date(),
    end_date: new Date(),
    project_id: '',
    assigned_to: []
  });

  // Date Picker State
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedImages, setSelectedImages] = useState([]);

  // Constants
  const API_URL = 'https://buildncraft.in/api/admin/tasks.php';

  // Mock Data for Dropdowns (Replace with API calls if available)

  const [users, setUsers] = useState([
    { id: 1, name: 'Admin User' },
    { id: 4, name: 'Site Manager' },
    { id: 5, name: 'Engineer' }
  ]);

  // Modern SaaS Colors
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
    warning: '#F39C12',
    warningBg: '#FEF9E7',
    danger: '#E74C3C',
    dangerBg: '#FDEDEC'
  };

  const [summary, setSummary] = useState({ total: 0, not_started: 0, in_progress: 0, completed: 0, delayed: 0 });

  useEffect(() => {
    fetchTasks();
    if (projects.length === 0) {
      dispatch(ProjectActions.getProjects());
    }
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      const result = await response.json();
      
      let taskList = [];
      if (Array.isArray(result?.tasks)) {
        taskList = result.tasks;
      } else if (result?.data && Array.isArray(result?.data)) {
        taskList = result.data;
      } else if (Array.isArray(result)) {
        taskList = result;
      }

      setTasks(taskList);

      // Calculate Summary if not provided by API
      if (result.summary) {
        setSummary(result.summary);
      } else {
        const counts = taskList.reduce((acc, t) => {
          acc.total++;
          const status = t.status?.toLowerCase();
          if (status === 'completed') acc.completed++;
          else if (status === 'in_progress') acc.in_progress++;
          else if (status === 'delayed') acc.delayed++;
          else acc.not_started++;
          return acc;
        }, { total: 0, not_started: 0, in_progress: 0, completed: 0, delayed: 0 });
        setSummary(counts);
      }

    } catch (error) {
      console.error('Error fetching tasks:', error);
      Alert.alert('Error', 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const AnalyticCard = ({ label, count, color, bg, icon, isActive, onPress }) => (
    <TouchableOpacity 
      style={[
        styles.anaCard, 
        { backgroundColor: bg || '#FFF' },
        isActive && { borderColor: color, borderWidth: 2, transform: [{ scale: 1.02 }] }
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.anaIconRow, { marginBottom: 10 }]}>
        <View style={[styles.cardIconWrap, { backgroundColor: color + '20' }]}>
          <Icon name={icon || 'chart-bar'} size={14} color={color} />
        </View>
        <Text title3 bold style={{ color: isActive ? color : P.text }}>{count}</Text>
      </View>
      <Text overline bold style={{ color: isActive ? color : P.secondaryText }}>{label.toUpperCase()}</Text>
    </TouchableOpacity>
  );

  const fetchTaskDetails = async (id) => {
    setDetailLoading(true);
    try {
      const response = await fetch(`${API_URL}?id=${id}`);
      const data = await response.json();
      console.log("Task Details:", data);

      if (data.status && data.task) {
        setSelectedTask(data.task);
        setDetailModalVisible(true);
      } else {
        Alert.alert('Error', 'Failed to fetch task details');
      }
    } catch (error) {
      console.error('Error fetching task details:', error);
      Alert.alert('Error', 'Network request failed');
    } finally {
      setDetailLoading(false);
    }
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'App needs camera permission to capture photos.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  const handleCamera = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
      return;
    }

    const result = await launchCamera({
      mediaType: 'photo',
      quality: 0.8,
      saveToPhotos: false,
      includeBase64: false,
    });

    if (result.didCancel) {
      console.log('User cancelled image picker');
    } else if (result.errorCode) {
      console.log('ImagePicker Error: ', result.errorMessage);
      Alert.alert('Error', result.errorMessage);
    } else if (result.assets && result.assets.length > 0) {
      const newImages = result.assets.map(asset => ({
        uri: asset.uri,
        type: asset.type || 'image/jpeg',
        fileName: asset.fileName || `task_${Date.now()}_${Math.floor(Math.random() * 1000)}.jpg`,
        size: asset.fileSize
      }));
      setSelectedImages(prev => [...prev, ...newImages]);
      setSelectedImage(newImages[0]);
    }
  };

  const handleGallery = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      includeBase64: false,
    });

    if (result.didCancel) {
      console.log('User cancelled gallery');
    } else if (result.errorCode) {
      Alert.alert('Error', result.errorMessage);
    } else if (result.assets && result.assets.length > 0) {
      const newImages = result.assets.map(asset => ({
        uri: asset.uri,
        type: asset.type || 'image/jpeg',
        fileName: asset.fileName || `task_${Date.now()}_${Math.floor(Math.random() * 1000)}.jpg`,
        size: asset.fileSize
      }));
      setSelectedImages(prev => [...prev, ...newImages]);
      setSelectedImage(newImages[0]);
    }
  };

  const handleDocumentPick = async () => {
    try {
      const res = await DocumentPicker.pick({
        type: [types.allFiles],
        allowMultiSelection: true
      });
      const newFiles = res.map(file => ({
        uri: file.uri,
        type: file.type,
        fileName: file.name,
        size: file.size
      }));
      setSelectedImages(prev => [...prev, ...newFiles]);
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        console.error('Picker Error:', err);
      }
    }
  };



  const handleSave = async () => {
    if (!formData.title || !formData.description) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const formDataPayload = new FormData();
    
    // Add basic fields
    formDataPayload.append('title', formData.title);
    formDataPayload.append('description', formData.description);
    formDataPayload.append('status', formData.status);
    formDataPayload.append('start_date', formData.start_date.toISOString().split('T')[0]);
    formDataPayload.append('end_date', formData.end_date.toISOString().split('T')[0]);
    formDataPayload.append('project_id', formData.project_id.toString());
    
    if (formData.id) {
      formDataPayload.append('id', formData.id.toString());
    }

    // Add assigned_to as multiple entries or comma separated based on backend expectation
    // Here we use comma separated as seen in the detail view split logic
    formDataPayload.append('assigned_to', formData.assigned_to.join(','));

    // Add Images/Files if selected
    if (selectedImages.length > 0) {
      selectedImages.forEach((file, index) => {
        if (file.isExisting) {
          // Keep existing files
          formDataPayload.append('existing_files[]', file.path);
        } else {
          // Upload new files
          formDataPayload.append('files[]', {
            uri: Platform.OS === 'android' ? file.uri : file.uri.replace('file://', ''),
            type: file.type || 'image/jpeg',
            name: file.fileName || `task_${Date.now()}_${index}.jpg`,
          });
        }
      });
    }

    if (isEditing) {
      try {
        const response = await fetch(API_URL, {
          method: 'POST', // Use POST with _method=PUT or just POST if API handles it, 
          // because some PHP environments don't support multipart with PUT
          headers: {
            'Accept': 'application/json',
            // Note: Don't set Content-Type header when using FormData, 
            // the browser/RN will set it automatically with the boundary
          },
          body: formDataPayload
        });
        const result = await response.json();
        if (result.success || result.status) {
          fetchTasks();
          setModalVisible(false);
          setSelectedImage(null);
        } else {
          Alert.alert('Error', result.message || 'Failed to update task');
        }
      } catch (e) {
        console.error(e);
        Alert.alert('Error', 'Network request failed');
      }
    } else {
      try {
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
          },
          body: formDataPayload
        });
        const result = await response.json();
        if (result.success || result.status || result.id) {
          fetchTasks();
          setModalVisible(false);
          setSelectedImage(null);
        } else {
          Alert.alert('Error', result.message || 'Failed to create task');
        }
      } catch (e) {
        console.error(e);
        Alert.alert('Error', 'Network request failed');
      }
    }
    setSaveLoading(false);
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${API_URL}?id=${id}`, {
                method: 'DELETE',
              });
              const result = await response.json();
              if (result.success || result.status) {
                fetchTasks();
              } else {
                Alert.alert('Error', 'Failed to delete task');
              }
            } catch (e) {
              console.error(e);
              Alert.alert('Error', 'Network request failed');
            }
          }
        }
      ]
    );
  };

  const openEditModal = (item) => {
    setFormData({
      id: item.id,
      title: item.title,
      description: item.description,
      status: item.status,
      start_date: new Date(item.start_date || new Date()),
      end_date: new Date(item.end_date || new Date()),
      project_id: item.project_id,
      assigned_to: item.assigned_to ? (typeof item.assigned_to === 'string' ? item.assigned_to.split(',') : item.assigned_to) : []
    });

    // Handle existing multiple files
    if (item.file_url) {
      const urls = item.file_url.split(',');
      const paths = item.file_path ? item.file_path.split(',') : [];
      const existingFiles = urls.map((url, index) => {
        let fullUrl = url.trim();
        if (!fullUrl.startsWith('http')) {
          fullUrl = `https://buildncraft.in/admin/${fullUrl}`;
        }
        return {
          uri: fullUrl,
          path: paths[index] || fullUrl.split('admin/').pop(), // Store relative path
          fileName: (paths[index] || fullUrl).split('/').pop(),
          type: fullUrl.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
          isExisting: true
        };
      });
      setSelectedImages(existingFiles);
    } else {
      setSelectedImages([]);
    }

    setIsEditing(true);
    setSelectedImage(null);
    setModalVisible(true);
  };

  const openAddModal = () => {
    setFormData({
      id: null,
      title: '',
      description: '',
      status: 'not_started',
      start_date: new Date(),
      end_date: new Date(),
      project_id: projects[0]?.id || 1, // Default to first project
      assigned_to: [user?.id || 1] // Default to current user
    });
    setIsEditing(false);
    setSelectedImage(null);
    setSelectedImages([]);
    setModalVisible(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return P.success;
      case 'in_progress': return P.info;
      case 'not_started': return P.warning;
      default: return P.secondaryText;
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'completed': return P.successBg;
      case 'in_progress': return P.infoBg;
      case 'not_started': return P.warningBg;
      default: return '#f2f2f2';
    }
  };

  const formatStatus = (status) => {
    return status ? status.replace(/_/g, ' ').toUpperCase() : 'UNKNOWN';
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'all') return true;
    return t.status === filter;
  });

  const renderTaskItem = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => fetchTaskDetails(item.id)}
      style={styles.card}
    >
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text headline bold style={{ color: P.text }}>{item.title}</Text>
          <Text caption2 style={{ color: P.secondaryText, marginTop: 2 }}>
            {item.project_name || `Project ID: ${item.project_id}`}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusBg(item.status) }]}>
          <Text caption2 bold style={{ color: getStatusColor(item.status) }}>
            {formatStatus(item.status)}
          </Text>
        </View>
      </View>

      <Text body2 numberOfLines={2} style={{ color: P.secondaryText, marginVertical: 8 }}>
        {item.description}
      </Text>

      {/* Progress Bar */}
      <View style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
          <Text caption2 style={{ color: P.secondaryText }}>Progress</Text>
          <Text caption2 bold style={{ color: P.primary }}>{item.progress || 0}%</Text>
        </View>
        <View style={{ height: 6, backgroundColor: '#E0E6ED', borderRadius: 3, overflow: 'hidden' }}>
          <View style={{ width: `${item.progress || 0}%`, height: '100%', backgroundColor: P.info }} />
        </View>
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.dateInfo}>
          <Icon name="calendar-alt" size={12} color={P.secondaryText} style={{ marginRight: 4 }} />
          <Text caption2 style={{ color: P.secondaryText }}>
            {item.start_date || 'N/A'} - {item.end_date || 'N/A'}
          </Text>
        </View>

        <View style={styles.actions}>
          {checkPerm('tasks', 'edit') && (
            <TouchableOpacity onPress={() => openEditModal(item)} style={[styles.actionBtn, { backgroundColor: P.infoBg }]}>
              <Icon name="pen" size={14} color={P.info} />
            </TouchableOpacity>
          )}
          {checkPerm('tasks', 'delete') && (
            <TouchableOpacity onPress={() => handleDelete(item.id)} style={[styles.actionBtn, { backgroundColor: P.dangerBg, marginLeft: 8 }]}>
              <Icon name="trash" size={14} color={P.danger} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <AdminBaseScreen
      title="Construction Tasks"
      renderRight={() => (
        checkPerm('tasks', 'add') && (
          <TouchableOpacity onPress={openAddModal} style={styles.headerAddBtn}>
            <Icon name="plus" size={16} color="#FFF" />
          </TouchableOpacity>
        )
      )}
      style={{ backgroundColor: P.bg }}
    >
      <View style={styles.container}>
        {/* Unified Summary & Filter Cards */}
        {!loading && (
          <View style={{ marginBottom: 20 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10, paddingRight: 20 }}>
              <AnalyticCard 
                label="Total" 
                count={summary.total} 
                icon="tasks" 
                color={P.primary} 
                bg={P.primary + '10'} 
                isActive={filter === 'all'}
                onPress={() => setFilter('all')}
              />
              <AnalyticCard 
                label="New" 
                count={summary.not_started} 
                icon="plus-circle" 
                color={P.warning} 
                bg={P.warning + '10'} 
                isActive={filter === 'not_started'}
                onPress={() => setFilter('not_started')}
              />
              <AnalyticCard 
                label="In-Progress" 
                count={summary.in_progress} 
                icon="spinner" 
                color={P.info} 
                bg={P.info + '10'} 
                isActive={filter === 'in_progress'}
                onPress={() => setFilter('in_progress')}
              />
              <AnalyticCard 
                label="Completed" 
                count={summary.completed} 
                icon="check-circle" 
                color={P.success} 
                bg={P.success + '10'} 
                isActive={filter === 'completed'}
                onPress={() => setFilter('completed')}
              />
              <AnalyticCard 
                label="Delayed" 
                count={summary.delayed} 
                icon="clock" 
                color={P.danger} 
                bg={P.danger + '10'} 
                isActive={filter === 'delayed'}
                onPress={() => setFilter('delayed')}
              />
            </ScrollView>
          </View>
        )}

        {loading ? (
          <ActivityIndicator size="large" color={P.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={filteredTasks}
            keyExtractor={(item) => item.id ? item.id.toString() : Math.random().toString()}
            renderItem={renderTaskItem}
            contentContainerStyle={{ paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Icon name="tasks" size={40} color={P.border} />
                <Text body2 style={{ color: P.secondaryText, marginTop: 10 }}>No tasks found in {filter.replace('_', ' ')}</Text>
              </View>
            }
          />
        )}

        {/* Task Details Modal */}
        <Modal
          visible={detailModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setDetailModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text title3 bold style={{ color: P.text }}>Task Details</Text>
                <TouchableOpacity onPress={() => setDetailModalVisible(false)}>
                  <Icon name="times" size={20} color={P.secondaryText} />
                </TouchableOpacity>
              </View>

              {detailLoading ? (
                <ActivityIndicator size="large" color={P.primary} style={{ marginTop: 20 }} />
              ) : selectedTask ? (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>

                  {/* Header Info */}
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 }}>
                    <View style={{ flex: 1 }}>
                      <Text headline bold style={{ color: P.text, fontSize: 18 }}>{selectedTask.title}</Text>
                      <Text body2 style={{ color: P.primary, marginTop: 4 }}>{selectedTask.project_name}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusBg(selectedTask.status) }]}>
                      <Text caption2 bold style={{ color: getStatusColor(selectedTask.status) }}>
                        {formatStatus(selectedTask.status)}
                      </Text>
                    </View>
                  </View>

                  {/* Images / Files */}
                  {(selectedTask.file_url || selectedTask.file_path) && (
                    <View style={{ marginBottom: 20 }}>
                      <Text overline bold style={{ color: P.secondaryText, marginBottom: 10 }}>ATTACHMENTS</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {(selectedTask.file_url || selectedTask.file_path).split(',').map((file, idx) => {
                          let fullUrl = file.trim();
                          if (!fullUrl.startsWith('http')) {
                            fullUrl = `https://buildncraft.in/admin/${fullUrl}`;
                          }
                          const isImage = fullUrl.toLowerCase().match(/\.(jpg|jpeg|png|gif)$/);
                          return (
                            <TouchableOpacity
                              key={idx}
                              style={{ marginRight: 12, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: P.border }}
                              onPress={() => Linking.openURL(fullUrl)}
                            >
                              {isImage ? (
                                <Image
                                  source={{ uri: fullUrl }}
                                  style={{ width: 140, height: 140 }}
                                  resizeMode="cover"
                                />
                              ) : (
                                <View style={{ width: 140, height: 140, backgroundColor: '#f8fafc', justifyContent: 'center', alignItems: 'center' }}>
                                  <Icon name="file-pdf" size={40} color={P.primary} />
                                  <Text caption2 style={{ color: P.secondaryText, marginTop: 10 }}>Document {idx + 1}</Text>
                                </View>
                              )}
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    </View>
                  )}

                  <Text padding Vertical={10} body1 style={{ color: P.secondaryText, lineHeight: 22 }}>
                    {selectedTask.description}
                  </Text>

                  {/* Progress */}
                  <View style={{ marginTop: 15, marginBottom: 20 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                      <Text subhead semibold style={{ color: P.text }}>Progress Completion</Text>
                      <Text subhead bold style={{ color: P.primary }}>{selectedTask.progress || 0}%</Text>
                    </View>
                    <View style={{ height: 8, backgroundColor: '#E0E6ED', borderRadius: 4, overflow: 'hidden' }}>
                      <View style={{ width: `${selectedTask.progress || 0}%`, height: '100%', backgroundColor: P.success }} />
                    </View>
                  </View>

                  {/* Meta Grid */}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', backgroundColor: '#F9FAFB', padding: 15, borderRadius: 12 }}>
                    <View style={{ width: '50%', marginBottom: 15 }}>
                      <Text caption1 style={{ color: P.secondaryText }}>Start Date</Text>
                      <Text body2 semibold style={{ color: P.text, marginTop: 2 }}>{selectedTask.start_date || 'N/A'}</Text>
                    </View>
                    <View style={{ width: '50%', marginBottom: 15 }}>
                      <Text caption1 style={{ color: P.secondaryText }}>End Date</Text>
                      <Text body2 semibold style={{ color: P.text, marginTop: 2 }}>{selectedTask.end_date || 'N/A'}</Text>
                    </View>
                    <View style={{ width: '100%', marginBottom: 15 }}>
                      <Text caption1 style={{ color: P.secondaryText }}>Location</Text>
                      <Text body2 semibold style={{ color: P.text, marginTop: 2 }}>{selectedTask.geo_location || 'Not Available'}</Text>
                    </View>
                    <View style={{ width: '100%' }}>
                      <Text caption1 style={{ color: P.secondaryText }}>Assignees</Text>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
                        {selectedTask.assignees ? selectedTask.assignees.split(',').map((assignee, index) => (
                          <View key={index} style={{ backgroundColor: '#EBF5FB', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginRight: 6, marginBottom: 6 }}>
                            <Text caption2 style={{ color: P.info }}>{assignee.trim()}</Text>
                          </View>
                        )) : <Text caption2 style={{ color: P.secondaryText }}>No assignees</Text>}
                      </View>
                    </View>
                  </View>

                </ScrollView>
              ) : null}
            </View>
          </View>
        </Modal>

        {/* Add/Edit Modal */}
        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text title3 bold style={{ color: P.text }}>{isEditing ? 'Edit Task' : 'New Task'}</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Icon name="times" size={20} color={P.secondaryText} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>

                <Text caption1 semibold style={styles.label}>Title</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Task Title"
                  value={formData.title}
                  onChangeText={(t) => setFormData({ ...formData, title: t })}
                />

                <Text caption1 semibold style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                  placeholder="Task Description"
                  multiline
                  value={formData.description}
                  onChangeText={(t) => setFormData({ ...formData, description: t })}
                />

                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <View style={{ flex: 0.48 }}>
                    <Text caption1 semibold style={styles.label}>Start Date</Text>
                    <TouchableOpacity onPress={() => { setShowStartDatePicker(!showStartDatePicker); setShowEndDatePicker(false); }} style={styles.dateInput}>
                      <Icon name="calendar" size={14} color={P.secondaryText} />
                      <Text body2 style={{ marginLeft: 8, color: P.text }}>
                        {formData.start_date.toISOString().split('T')[0]}
                      </Text>
                    </TouchableOpacity>
                    {showStartDatePicker && (
                      <View style={{ marginTop: 10, borderWidth: 1, borderColor: P.border, borderRadius: 8 }}>
                        <Calendar
                          onDayPress={(day) => {
                            setFormData({ ...formData, start_date: new Date(day.timestamp) });
                            setShowStartDatePicker(false);
                          }}
                          markedDates={{
                            [formData.start_date.toISOString().split('T')[0]]: { selected: true, selectedColor: P.primary }
                          }}
                          theme={{
                            calendarBackground: '#ffffff',
                            textSectionTitleColor: '#b6c1cd',
                            selectedDayBackgroundColor: P.primary,
                            selectedDayTextColor: '#ffffff',
                            todayTextColor: P.primary,
                            dayTextColor: '#2d4150',
                            textDisabledColor: '#d9e1e8',
                            arrowColor: P.primary,
                          }}
                        />
                      </View>
                    )}
                  </View>
                  <View style={{ flex: 0.48 }}>
                    <Text caption1 semibold style={styles.label}>End Date</Text>
                    <TouchableOpacity onPress={() => { setShowEndDatePicker(!showEndDatePicker); setShowStartDatePicker(false); }} style={styles.dateInput}>
                      <Icon name="calendar" size={14} color={P.secondaryText} />
                      <Text body2 style={{ marginLeft: 8, color: P.text }}>
                        {formData.end_date.toISOString().split('T')[0]}
                      </Text>
                    </TouchableOpacity>
                    {showEndDatePicker && (
                      <View style={{ marginTop: 10, borderWidth: 1, borderColor: P.border, borderRadius: 8 }}>
                        <Calendar
                          onDayPress={(day) => {
                            setFormData({ ...formData, end_date: new Date(day.timestamp) });
                            setShowEndDatePicker(false);
                          }}
                          markedDates={{
                            [formData.end_date.toISOString().split('T')[0]]: { selected: true, selectedColor: P.primary }
                          }}
                          theme={{
                            calendarBackground: '#ffffff',
                            textSectionTitleColor: '#b6c1cd',
                            selectedDayBackgroundColor: P.primary,
                            selectedDayTextColor: '#ffffff',
                            todayTextColor: P.primary,
                            dayTextColor: '#2d4150',
                            textDisabledColor: '#d9e1e8',
                            arrowColor: P.primary,
                          }}
                        />
                      </View>
                    )}
                  </View>
                </View>

                <Text caption1 semibold style={styles.label}>Status</Text>
                <View style={styles.pickerContainer}>
                  {['not_started', 'in_progress', 'completed'].map(status => (
                    <TouchableOpacity
                      key={status}
                      style={[
                        styles.statusOption,
                        formData.status === status && { backgroundColor: getStatusColor(status), borderColor: getStatusColor(status) }
                      ]}
                      onPress={() => setFormData({ ...formData, status })}
                    >
                      <Text caption2 style={{ color: formData.status === status ? '#FFF' : P.secondaryText }}>
                        {formatStatus(status)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text caption1 semibold style={styles.label}>Project</Text>
                <View style={styles.pickerContainer}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {projects.map(proj => (
                      <TouchableOpacity
                        key={proj.id}
                        style={[
                          styles.statusOption,
                          formData.project_id === proj.id && { backgroundColor: P.primary, borderColor: P.primary }
                        ]}
                        onPress={() => setFormData({ ...formData, project_id: proj.id })}
                      >
                        <Text caption2 style={{ color: formData.project_id === proj.id ? '#FFF' : P.secondaryText }}>
                          {proj.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <Text caption1 semibold style={styles.label}>Task Photo / File</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <TouchableOpacity 
                    style={[styles.captureBtn, { flex: 1, height: 50, flexDirection: 'row', backgroundColor: P.info + '10', borderColor: P.info }]} 
                    onPress={handleCamera}
                  >
                    <Icon name="camera" size={16} color={P.info} />
                    <Text caption2 bold style={{ color: P.info, marginLeft: 8 }}>Camera</Text>
                  </TouchableOpacity>
                  <View style={{ width: 10 }} />
                  <TouchableOpacity 
                    style={[styles.captureBtn, { flex: 1, height: 50, flexDirection: 'row', backgroundColor: P.success + '10', borderColor: P.success }]} 
                    onPress={handleDocumentPick}
                  >
                    <Icon name="file-upload" size={16} color={P.success} />
                    <Text caption2 bold style={{ color: P.success, marginLeft: 8 }}>Files</Text>
                  </TouchableOpacity>
                </View>

                {selectedImages.length > 0 && (
                  <View style={{ marginTop: 10 }}>
                    {selectedImages.map((file, idx) => (
                      <View key={idx} style={[styles.previewContainer, { marginBottom: 15 }]}>
                        {['image/jpeg', 'image/png', 'image/jpg'].includes(file.type) ? (
                          <Image source={{ uri: file.uri }} style={styles.previewImage} />
                        ) : (
                          <View style={[styles.previewImage, { justifyContent: 'center', alignItems: 'center', backgroundColor: P.bg }]}>
                            <Icon name="file-alt" size={30} color={P.secondaryText} />
                            <Text caption2 style={{ marginTop: 5, color: P.secondaryText }} numberOfLines={1}>{file.fileName}</Text>
                          </View>
                        )}
                        <TouchableOpacity 
                          style={styles.removeImageBtn} 
                          onPress={() => setSelectedImages(prev => prev.filter((_, i) => i !== idx))}
                        >
                          <Icon name="times" size={12} color="#FFF" />
                        </TouchableOpacity>
                      </View>
                    ))}
                    <TouchableOpacity 
                      style={{ alignItems: 'center', paddingVertical: 10 }}
                      onPress={handleCamera}
                    >
                      <Text overline style={{ color: P.primary }}>+ Add more from camera</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <Button
                  full
                  loading={saveLoading}
                  style={{ marginTop: 20, backgroundColor: P.primary }}
                  onPress={handleSave}
                >
                  {isEditing ? 'Update Task' : 'Create Task'}
                </Button>

              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20
  },
  headerAddBtn: {
    backgroundColor: '#2C3E50',
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center'
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    padding: 4,
    borderRadius: 8
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6
  },
  filterTabActive: {
    backgroundColor: '#2C3E50', // P.primary
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E0E6ED',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 10
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F5F7FA'
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  actions: {
    flexDirection: 'row'
  },
  actionBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 50
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end'
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    height: '85%'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  label: {
    color: '#7F8C8D', // P.secondaryText
    marginBottom: 6,
    marginTop: 12
  },
  input: {
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E6ED',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 50,
    fontSize: 14,
    color: '#2C3E50'
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E6ED',
    borderRadius: 8,
    padding: 12
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 5
  },
  statusOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E6ED',
    marginRight: 8,
    marginBottom: 8
  },
  cameraContainer: {
    marginTop: 10,
    marginBottom: 20
  },
  captureBtn: {
    height: 120,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E6ED',
    borderRadius: 12,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center'
  },
  previewContainer: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative'
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover'
  },
  removeImageBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // Analytic Card Styles
  anaCard: {
    width: 140,
    padding: 16,
    borderRadius: 16,
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 2
  },
  anaIconRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cardIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  }
});

export default AdminTasks;
