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
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import DocumentPicker, { types } from 'react-native-document-picker';
import { useTranslation } from 'react-i18next';
import { BaseStyle, useTheme } from '@/config';
import { Text, Icon, Button, SafeAreaView } from '@/components';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useSelector } from 'react-redux';
import { Calendar } from 'react-native-calendars';

const AdminToDo = (props) => {
  const { navigation } = props;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { user } = useSelector((state) => state.auth);
  const { permissions: rolesPermissions } = useSelector((state) => state.role);
  const userRolePermissions = user ? rolesPermissions[user?.role_id] : null;

  const isSuperAdmin = user?.role_id == 10;

  const checkPerm = (module, action = 'view') => {
    if (isSuperAdmin) return true;
    if (!userRolePermissions) return true; // Default to true if not loaded yet

    const modulePerms = userRolePermissions.module_permissions?.[module];
    if (modulePerms && modulePerms[action]) {
      return true;
    }
    return false;
  };

  // Layout & UI State
  const [loading, setLoading] = useState(false);
  const [todos, setTodos] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // all, not_started, in_progress, completed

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
  const API_URL = 'https://buildncraft.in/api/admin/todo.php';

  // Mock Data for Dropdowns (Replace with API calls if available)
  const [projects, setProjects] = useState([
    { id: 1, name: 'Swanlake Residency' },
    { id: 2, name: 'Akshita Heights' },
    { id: 3, name: 'Murthy Villa' }
  ]);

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
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      const result = await response.json();
      
      let todoList = [];
      if (Array.isArray(result?.todos)) {
        todoList = result.todos;
      } else if (result?.data && Array.isArray(result?.data)) {
        todoList = result.data;
      }

      setTodos(todoList);

      // Calculate Summary
      const counts = todoList.reduce((acc, t) => {
        acc.total++;
        const status = t.status?.toLowerCase();
        if (status === 'completed') acc.completed++;
        else if (status === 'in_progress') acc.in_progress++;
        else if (status === 'delayed') acc.delayed++;
        else acc.not_started++;
        return acc;
      }, { total: 0, not_started: 0, in_progress: 0, completed: 0, delayed: 0 });
      setSummary(counts);

    } catch (error) {
      console.error('Error fetching todos:', error);
      Alert.alert('Error', 'Failed to fetch todos');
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
        fileName: asset.fileName || `todo_${Date.now()}_${Math.floor(Math.random() * 1000)}.jpg`,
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
        fileName: asset.fileName || `todo_${Date.now()}_${Math.floor(Math.random() * 1000)}.jpg`,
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

    setSaveLoading(true);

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

    formDataPayload.append('assigned_to', formData.assigned_to.join(','));

    // Add Images/Files if selected
    if (selectedImages.length > 0) {
      selectedImages.forEach((file, index) => {
        formDataPayload.append('files[]', {
          uri: Platform.OS === 'android' ? file.uri : file.uri.replace('file://', ''),
          type: file.type || 'image/jpeg',
          name: file.fileName || `todo_${Date.now()}_${index}.jpg`,
        });
      });
    }

    if (isEditing) {
      try {
        const response = await fetch(API_URL, {
          method: 'POST', // Some PHP APIs prefer POST for multipart even if editing
          headers: {
            'Accept': 'application/json',
          },
          body: formDataPayload
        });
        const result = await response.json();
        if (result.success || result.status) {
          fetchTodos();
          setModalVisible(false);
          setSelectedImage(null);
        } else {
          Alert.alert('Error', result.message || 'Failed to update todo');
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
          fetchTodos();
          setModalVisible(false);
          setSelectedImage(null);
        } else {
          Alert.alert('Error', result.message || 'Failed to create todo');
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
      'Delete Todo',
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
                fetchTodos();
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
      assigned_to: item.assigned_to || []
    });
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

  const filteredTodos = todos.filter(t => {
    if (filter === 'all') return true;
    return t.status === filter;
  });

  const renderTodoItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text headline bold style={{ color: P.text }}>{item.title}</Text>
          <Text caption2 style={{ color: P.secondaryText, marginTop: 2 }}>
            Project ID: {item.project_id}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusBg(item.status) }]}>
          <Text caption2 bold style={{ color: getStatusColor(item.status) }}>
            {formatStatus(item.status)}
          </Text>
        </View>
      </View>

      <Text body2 style={{ color: P.secondaryText, marginVertical: 8 }}>
        {item.description}
      </Text>

      <View style={styles.cardFooter}>
        <View style={styles.dateInfo}>
          <Icon name="calendar-alt" size={12} color={P.secondaryText} style={{ marginRight: 4 }} />
          <Text caption2 style={{ color: P.secondaryText }}>
            {item.start_date} - {item.end_date}
          </Text>
        </View>

        <View style={styles.actions}>
          {checkPerm('todo', 'edit') && (
            <TouchableOpacity onPress={() => openEditModal(item)} style={[styles.actionBtn, { backgroundColor: P.infoBg }]}>
              <Icon name="pen" size={14} color={P.info} />
            </TouchableOpacity>
          )}
          {checkPerm('todo', 'delete') && (
            <TouchableOpacity onPress={() => handleDelete(item.id)} style={[styles.actionBtn, { backgroundColor: P.dangerBg, marginLeft: 8 }]}>
              <Icon name="trash" size={14} color={P.danger} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <AdminBaseScreen
      title="To-Do List"
      renderRight={() => (
        checkPerm('todo', 'add') && (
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
                icon="list-ul" 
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
                icon="check-square" 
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
            data={filteredTodos}
            keyExtractor={(item) => item.id ? item.id.toString() : Math.random().toString()}
            renderItem={renderTodoItem}
            contentContainerStyle={{ paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Icon name="clipboard-check" size={40} color={P.border} />
                <Text body2 style={{ color: P.secondaryText, marginTop: 10 }}>No tasks found in {filter.replace('_', ' ')}</Text>
              </View>
            }
          />
        )}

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
                <Text title3 bold style={{ color: P.text }}>{isEditing ? 'Edit Todo' : 'New Todo'}</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Icon name="times" size={20} color={P.secondaryText} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>

                <Text caption1 semibold style={styles.label}>Title</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Todo Title"
                  value={formData.title}
                  onChangeText={(t) => setFormData({ ...formData, title: t })}
                />

                <Text caption1 semibold style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                  placeholder="Todo Description"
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
                <Text caption1 semibold style={styles.label}>Upload</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <TouchableOpacity 
                    style={[styles.chooseFileBtn, { flex: 1, flexDirection: 'row', justifyContent: 'center', backgroundColor: P.infoBg, borderColor: P.info }]} 
                    onPress={handleCamera}
                  >
                    <Icon name="camera" size={14} color={P.info} />
                    <Text caption2 bold style={{ color: P.info, marginLeft: 8 }}>Camera</Text>
                  </TouchableOpacity>
                  <View style={{ width: 10 }} />
                  <TouchableOpacity 
                    style={[styles.chooseFileBtn, { flex: 1, flexDirection: 'row', justifyContent: 'center', backgroundColor: P.successBg, borderColor: P.success }]} 
                    onPress={handleDocumentPick}
                  >
                    <Icon name="file-upload" size={14} color={P.success} />
                    <Text caption2 bold style={{ color: P.success, marginLeft: 8 }}>Files</Text>
                  </TouchableOpacity>
                </View>

                {selectedImages.length > 0 && (
                  <View style={{ marginTop: 10 }}>
                    {selectedImages.map((file, idx) => (
                      <View key={idx} style={[styles.uploadContainer, { padding: 10, marginBottom: 15, flexDirection: 'row', alignItems: 'center' }]}>
                        <Icon name={file.type?.includes('image') ? 'image' : 'file-alt'} size={16} color={P.primary} />
                        <View style={[styles.fileNameContainer, { flex: 1, marginLeft: 10 }]}>
                          <Text caption2 numberOfLines={1} style={{ color: P.text }}>
                            {file.fileName || 'File selected'}
                          </Text>
                        </View>
                        <TouchableOpacity onPress={() => setSelectedImages(prev => prev.filter((_, i) => i !== idx))} style={{ padding: 5 }}>
                          <Icon name="times-circle" size={16} color={P.accent} />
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
                  {isEditing ? 'Update Todo' : 'Create Todo'}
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
  uploadContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E6ED',
    borderRadius: 8,
    height: 50,
    overflow: 'hidden'
  },
  chooseFileBtn: {
    backgroundColor: '#E0E6ED',
    height: '100%',
    paddingHorizontal: 15,
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#CED4DA'
  },
  fileNameContainer: {
    flex: 1,
    paddingHorizontal: 12,
    justifyContent: 'center'
  },
  imagePreviewWrapper: {
    marginTop: 10,
    width: 100,
    height: 100,
    borderRadius: 8,
    position: 'relative'
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: 8
  },
  removeIcon: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#E74C3C',
    width: 20,
    height: 20,
    borderRadius: 10,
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

export default AdminToDo;
