import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { View, ScrollView, StyleSheet, TouchableOpacity, Dimensions, Modal, FlatList, Animated, ActivityIndicator, Alert, RefreshControl, Linking, Platform, PermissionsAndroid } from 'react-native';
import { useTheme, BaseStyle } from '@/config';
import { Header, Icon, Text, SafeAreaView, TextInput, Button } from '@/components';
import { PieChart } from 'react-native-chart-kit';
import moment from 'moment';
import DocumentPicker, { types } from 'react-native-document-picker';
import { Calendar, CalendarList, Agenda } from 'react-native-calendars';
import ProjectMaterials from './ProjectMaterials';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

const { width, height } = Dimensions.get('window');

// Modern Palette
const P = {
  bg: '#F5F7FA',
  primary: '#2C3E50',
  secondary: '#34495E',
  accent: '#E74C3C',
  text: '#2C3E50',
  subText: '#7F8C8D',
  card: '#FFFFFF',
  border: '#E0E6ED',
  success: '#27AE60',
  warning: '#F39C12',
  danger: '#C0392B',
  info: '#2980B9'
};

const AdminProjectDetails = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { project = { name: 'PROJ-001', id: 0 } } = route.params || {};
  const [selectedTab, setSelectedTab] = useState('Overview');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const { permissions: rolesPermissions } = useSelector((state) => state.role);
  const userRolePermissions = user ? rolesPermissions[user?.role_id] : null;
  const isSuperAdmin = user?.role_id == 10;

  const checkPerm = (module, action = 'view') => {
    if (isSuperAdmin) return true;
    if (!userRolePermissions) return true;

    let apiModule = module;
    const mappings = {
      'estimates': 'estimate_menu',
      'parties': 'party_menu',
      'payments': 'payment_schedule',
      'designs': 'designs_menu',
      'files': 'files_menu',
      'attendance': 'attendance_menu',
      'tasks': 'tasks_menu',
      'todo': 'todo_menu',
      'materials': 'material_menu',
      'transactions': 'transactions_menu',
      'overview': 'overview_menu'
    };

    if (mappings[module]) {
      apiModule = mappings[module];
    }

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

  const [designs, setDesigns] = useState([]);
  const [designSubTab, setDesignSubTab] = useState('2D Layout');
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [addModalType, setAddModalType] = useState('');
  const [uploadFormData, setUploadFormData] = useState({ title: '', description: '', status: 'pending' });
  const [pickedFile, setPickedFile] = useState(null);
  const [pickedFiles, setPickedFiles] = useState([]);

  const designSubTabs = [
    '2D Layout',
    '3D Layout',
    'Structural',
    'Other'
  ].filter(tab => {
    if (tab === '2D Layout') return checkPerm('designs_2d');
    if (tab === '3D Layout') return checkPerm('designs_3d');
    return true;
  });

  const categoryMapping = {
    '2D Layout': '2d',
    '3D Layout': '3d',
    'Structural': 'structural',
    'Other': 'other'
  };

  const API_URL = 'https://buildncraft.in/api/admin/projects/designs.php';
  const TRANSACTION_API = 'https://buildncraft.in/api/admin/projects/transactions.php';
  const TASK_API = 'https://buildncraft.in/api/admin/projects/tasks.php';
  const TODO_API = 'https://buildncraft.in/api/admin/projects/todos.php';
  const SCHEDULE_API = 'https://buildncraft.in/api/admin/projects/schedules.php';
  const PROD_FILES_API = 'https://buildncraft.in/api/admin/projects/prod_files.php';
  const ATTENDANCE_API = 'https://buildncraft.in/api/admin/projects/attendance.php';
  const PROJECTS_API = 'https://buildncraft.in/api/admin/projects.php';
  const PROJECT_UPDATE_API = 'https://buildncraft.in/api/admin/projects/update.php';

  const [transactions, setTransactions] = useState([]);
  const [transSummary, setTransSummary] = useState(null);
  const [transactionSearch, setTransactionSearch] = useState('');
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [projectParties, setProjectParties] = useState([]);
  const [projectPartiesSummary, setProjectPartiesSummary] = useState(null);
  const [partySearch, setPartySearch] = useState('');
  const [editingTransactionId, setEditingTransactionId] = useState(null);
  const [dateTarget, setDateTarget] = useState('transaction'); // 'transaction', 'task_start', 'task_end'

  // Transaction Add States
  const [isTransTypeModalVisible, setIsTransTypeModalVisible] = useState(false);
  const [selectedTransType, setSelectedTransType] = useState(null);
  const [isTransFormModalVisible, setIsTransFormModalVisible] = useState(false);
  const [parties, setParties] = useState([]);
  const [transFormData, setTransFormData] = useState({
    party_id: '',
    party_to_id: '',
    amount: '',
    method: 'Cash',
    payment_date: moment().format('YYYY-MM-DD'),
    notes: ''
  });

  // Task States
  const [tasks, setTasks] = useState([]);
  const [taskSummary, setTaskSummary] = useState(null);
  const [taskSearch, setTaskSearch] = useState('');
  const [isTaskFormModalVisible, setIsTaskFormModalVisible] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskFormData, setTaskFormData] = useState({
    title: '',
    description: '',
    assigned_to: [],
    status: 'not_started',
    start_date: moment().format('YYYY-MM-DD'),
    end_date: moment().format('YYYY-MM-DD'),
    progress: 0
  });
  const [pickedTaskFiles, setPickedTaskFiles] = useState([]);

  // Todo States
  const [todos, setTodos] = useState([]);
  const [todoSummary, setTodoSummary] = useState(null);
  const [todoSearch, setTodoSearch] = useState('');
  const [isTodoFormModalVisible, setIsTodoFormModalVisible] = useState(false);
  const [editingTodoId, setEditingTodoId] = useState(null);
  const [todoFormData, setTodoFormData] = useState({
    title: '',
    description: '',
    assigned_to: [],
    status: 'not_started',
    start_date: moment().format('YYYY-MM-DD'),
    end_date: moment().format('YYYY-MM-DD')
  });

  // Schedule States
  const [schedules, setSchedules] = useState([]);
  const [projectBudget, setProjectBudget] = useState(0);
  const [isScheduleModalVisible, setIsScheduleModalVisible] = useState(false);
  const [editingScheduleId, setEditingScheduleId] = useState(null);
  const [scheduleFormData, setScheduleFormData] = useState({
    payment_stage: '',
    work_stages: '',
    start_date: moment().format('YYYY-MM-DD'),
    end_date: moment().format('YYYY-MM-DD'),
    pay_date: moment().format('YYYY-MM-DD'),
    percentage: ''
  });

  const [isPaymentModalVisible, setIsPaymentModalVisible] = useState(false);
  const [isHistoryModalVisible, setIsHistoryModalVisible] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [paymentFormData, setPaymentFormData] = useState({
    amount: '',
    payment_date: moment().format('YYYY-MM-DD'),
    payment_mode: '',
    description: ''
  });

  // Production Files States
  const [prodFiles, setProdFiles] = useState([]);
  const [fileSearch, setFileSearch] = useState('');
  const [isFileModalVisible, setIsFileModalVisible] = useState(false);
  const [fileFormData, setFileFormData] = useState({
    description: ''
  });

  // Attendance States
  const [attendanceUsers, setAttendanceUsers] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState({ present: 0, absent: 0, leave: 0 });
  const [availableParties, setAvailableParties] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState(moment().format('YYYY-MM-DD'));
  const [isAssignUserModalVisible, setIsAssignUserModalVisible] = useState(false);
  const [markingAttendance, setMarkingAttendance] = useState(false);
  const [selectedPartiesToAssign, setSelectedPartiesToAssign] = useState([]);
  const [attendanceSearch, setAttendanceSearch] = useState('');

  // Project Edit States
  const [projectData, setProjectData] = useState(project);
  const [isEditProjectModalVisible, setIsEditProjectModalVisible] = useState(false);
  const [packages, setPackages] = useState([]);
  const [isProjectOptionsVisible, setIsProjectOptionsVisible] = useState(false);
  const [editProjectFormData, setEditProjectFormData] = useState({
    name: '',
    project_budget: '',
    start_date: '',
    end_date: '',
    status: '',
    project_address: '',
    plot_area: '',
    built_up_area: '',
    floors: '',
    package: '',
    how_it_started: '',
    project_progress: '',
    description: '',
    manager_number: ''
  });

  const [overviewData, setOverviewData] = useState(null);

  React.useEffect(() => {
    if (selectedTab === 'Overview') {
      fetchOverview();
    } else if (selectedTab === 'Designs') {
      fetchDesigns();
    } else if (selectedTab === 'Files') {
      fetchProdFiles();
    } else if (selectedTab === 'Transaction') {
      fetchTransactions();
    } else if (selectedTab === 'Party') {
      fetchProjectParties();
    } else if (selectedTab === 'Tasks') {
      fetchTasks();
    } else if (selectedTab === 'To-do') {
      fetchTodos();
    } else if (selectedTab === 'Payment Schedule') {
      fetchSchedules();
    } else if (selectedTab === 'Attendance') {
      fetchAttendance();
    }
  }, [selectedTab, designSubTab]);

  React.useEffect(() => {
    fetchOverview();
    fetchProjectDetails();
    fetchPackages();
    fetchParties();
  }, []);

  const fetchOverview = async () => {
    setLoading(true);
    try {
      const response = await fetch(`https://buildncraft.in/api/admin/projects/overview.php?id=${project?.id || projectData?.id}`);
      const result = await response.json();
      if (result.status) {
        setOverviewData(result);
      }
    } catch (error) {
      console.error("Fetch Overview Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchProjectDetails = async () => {
    try {
      const response = await fetch(`${PROJECTS_API}?id=${project?.id || projectData?.id}`);
      const text = await response.text();
      try {
        const result = JSON.parse(text);
        if (result.status) {
          setProjectData(result.project || result.data);
        }
      } catch (e) {
        console.error("Fetch Project Details Parse Error:", text);
      }
    } catch (error) {
      console.error("Fetch Project Details Error:", error);
    }
  };

  const fetchPackages = async () => {
    try {
      const response = await fetch(`${PROJECTS_API}?packages=1`);
      const text = await response.text();
      try {
        const result = JSON.parse(text);
        if (result.status) {
          setPackages(result.packages);
        }
      } catch (e) {
        console.error("Fetch Packages Parse Error:", text);
      }
    } catch (error) {
      console.error("Fetch Packages Error:", error);
    }
  };

  const handleUpdateProject = async () => {
    if (!editProjectFormData.name) {
      return Alert.alert('Error', 'Project name is required');
    }

    setLoading(true);
    try {
      const response = await fetch(PROJECT_UPDATE_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          project_id: project.id,
          ...editProjectFormData
        })
      });

      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', 'Project updated successfully');
        setIsEditProjectModalVisible(false);
        fetchProjectDetails();
      } else {
        Alert.alert('Error', result.message || 'Update failed');
      }
    } catch (error) {
      console.error("Update Project Error:", error);
      Alert.alert('Error', 'An error occurred while updating the project');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectParties = async () => {
    setLoading(true);
    try {
      const response = await fetch(`https://buildncraft.in/api/admin/projects/parties.php?project_id=${project.id || 1}`);
      const text = await response.text();
      try {
        const result = JSON.parse(text);
        if (result.status) {
          setProjectParties(result.parties || []);
          setProjectPartiesSummary(result.summary);
        }
      } catch (e) {
        console.error("Fetch Project Parties Parse Error:", text);
      }
    } catch (error) {
      console.error("Fetch Project Parties Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchParties = async () => {
    try {
      const response = await fetch(`https://buildncraft.in/api/admin/parties.php`);
      const text = await response.text();
      try {
        const result = JSON.parse(text);
        if (result.status) {
          setParties(result.parties || result.data || []);
        }
      } catch (e) {
        console.error("Fetch Parties Parse Error:", text);
      }
    } catch (error) {
      console.error("Fetch Parties Network Error:", error);
    }
  };

  const fetchDesigns = async () => {
    setLoading(true);
    try {
      const cat = selectedTab === 'Files' ? 'other' : categoryMapping[designSubTab];
      const response = await fetch(`${API_URL}?project_id=${project.id || 1}&category=${cat}`);

      const text = await response.text();
      try {
        const result = JSON.parse(text);
        if (result.status) {
          setDesigns(result.files || []);
        } else {
          console.warn("API Error:", result.message);
        }
      } catch (e) {
        console.error("JSON Parse Error. Response was:", text);
      }
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    if (selectedTab === 'Designs' || selectedTab === 'Files') {
      fetchDesigns();
    } else if (selectedTab === 'Transaction') {
      fetchTransactions();
    } else if (selectedTab === 'Tasks') {
      fetchTasks();
    } else if (selectedTab === 'To-do') {
      fetchTodos();
    }
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${TRANSACTION_API}?project_id=${project.id || 1}`);
      const result = await response.json();
      if (result.status) {
        setTransactions(result.transactions || []);
        setTransSummary(result.summary);
        setParties(result.parties || []);
      }
    } catch (error) {
      console.error("Transaction Fetch Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${TASK_API}?project_id=${project.id || 1}`);
      const result = await response.json();
      if (result.status) {
        setTasks(result.tasks || []);
        setTaskSummary(result.summary);
        if (result.parties) setParties(result.parties);
      }
    } catch (error) {
      console.error("Task Fetch Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchTodos = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${TODO_API}?project_id=${project.id || 1}`);
      const result = await response.json();
      if (result.status) {

        setTodos(result.todos || []);
        setTodoSummary(result.summary);
        if (result.parties) setParties(result.parties);
      }
    } catch (error) {
      console.error("Todo Fetch Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${SCHEDULE_API}?project_id=${project.id || 1}`);
      const text = await response.text();
      try {
        const result = JSON.parse(text);
        if (result.status) {
          setSchedules(result.schedules || []);
          setProjectBudget(result.project_budget || 0);
        }
      } catch (e) {
        console.error("Schedule Parse Error:", e, text);
      }
    } catch (error) {
      console.error("Fetch Schedules Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchPaymentHistory = async (scheduleId) => {
    try {
      const response = await fetch(`${SCHEDULE_API}?history=1&schedule_id=${scheduleId}&project_id=${project.id || 1}`);
      const result = await response.json();
      if (result.status) {
        setPaymentHistory(result.receipts || []);
      }
    } catch (error) {
      console.error("Fetch History Error:", error);
    }
  };

  const handleAddSchedule = async () => {
    if (!scheduleFormData.payment_stage || !scheduleFormData.percentage) {
      return Alert.alert('Error', 'Stage and Percentage are required');
    }
    setLoading(true);
    try {
      const payload = {
        project_id: project.id || 1,
        payment_stage: scheduleFormData.payment_stage,
        work_stages: scheduleFormData.work_stages,
        start_date: scheduleFormData.start_date,
        end_date: scheduleFormData.end_date,
        pay_date: scheduleFormData.pay_date,
        percentage: scheduleFormData.percentage
      };
      if (editingScheduleId) payload.schedule_id = editingScheduleId;

      const response = await fetch(SCHEDULE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', result.message);
        setIsScheduleModalVisible(false);
        fetchSchedules();
      } else {
        Alert.alert('Error', result.message || 'Operation failed');
      }
    } catch (error) {
      console.error("Schedule Save Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordPayment = async () => {
    if (!paymentFormData.amount) return Alert.alert('Error', 'Amount is required');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('action', 'record_payment');
      formData.append('schedule_id', selectedSchedule.id);
      formData.append('project_id', project.id || 1);
      formData.append('amount', paymentFormData.amount);
      formData.append('payment_date', paymentFormData.payment_date);
      formData.append('payment_mode', paymentFormData.payment_mode);
      formData.append('description', paymentFormData.description);

      if (pickedFile) {
        formData.append('payment_proof', {
          uri: Platform.OS === 'android' ? pickedFile.uri : pickedFile.uri.replace('file://', ''),
          type: pickedFile.type || 'application/octet-stream',
          name: pickedFile.name || 'payment_proof'
        });
      }

      const response = await fetch(SCHEDULE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data' },
        body: formData
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', 'Payment recorded');
        setIsPaymentModalVisible(false);
        fetchSchedules();
      } else {
        Alert.alert('Error', result.message || 'Failed to record payment');
      }
    } catch (error) {
      console.error("Payment Record Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSchedule = async (sid) => {
    Alert.alert('Delete', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            const response = await fetch(`${SCHEDULE_API}?schedule_id=${sid}&project_id=${project.id || 1}`, {
              method: 'DELETE'
            });
            const result = await response.json();
            if (result.status) fetchSchedules();
          } catch (e) { Alert.alert('Error', 'Delete failed'); }
        }
      }
    ]);
  };

  const fetchAttendance = async (date = attendanceDate) => {
    setLoading(true);
    try {
      const response = await fetch(`${ATTENDANCE_API}?project_id=${project.id || 1}&date=${date}`);
      const text = await response.text();
      try {
        const result = JSON.parse(text);
        if (result.status) {
          setAttendanceUsers(result.users || []);
          setAttendanceSummary(result.summary || { present: 0, absent: 0, leave: 0 });
          setAvailableParties(result.available_parties || []);
        }
      } catch (e) {
        console.error("Attendance Parse Error:", text);
      }
    } catch (error) {
      console.error("Attendance Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async (party_id, status, note = '') => {
    setMarkingAttendance(true);
    try {
      const payload = {
        action: 'mark',
        project_id: project.id || 1,
        date: attendanceDate,
        attendance: [{ party_id, status, note }]
      };

      const response = await fetch(ATTENDANCE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (result.status) {
        fetchAttendance();
      } else {
        Alert.alert('Error', result.message || 'Marking failed');
      }
    } catch (error) {
      console.error("Attendance Mark Error:", error);
    } finally {
      setMarkingAttendance(false);
    }
  };

  const handleAssignUsers = async (partyIds) => {
    if (!partyIds.length) return Alert.alert('Error', 'Please select users to assign');
    setLoading(true);
    try {
      const payload = {
        action: 'assign',
        project_id: project.id || 1,
        party_ids: partyIds
      };

      const response = await fetch(ATTENDANCE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', 'Users assigned successfully');
        setIsAssignUserModalVisible(false);
        fetchAttendance();
      } else {
        Alert.alert('Error', result.message || 'Assignment failed');
      }
    } catch (error) {
      console.error("Attendance Assign Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProdFiles = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${PROD_FILES_API}?project_id=${project.id || 1}`);
      const result = await response.json();
      if (result.status) {
        setProdFiles(result.files || []);
      }
    } catch (error) {
      console.error("Fetch Files Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAddProdFile = async () => {
    if (!fileFormData.title || !pickedFile) {
      return Alert.alert('Error', 'Title and File are required');
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('project_id', project.id || 1);
      formData.append('title', fileFormData.title);
      formData.append('description', fileFormData.description || '');
      formData.append('project_file', {
        uri: Platform.OS === 'android' ? pickedFile.uri : pickedFile.uri.replace('file://', ''),
        type: pickedFile.type || 'application/octet-stream',
        name: pickedFile.name || 'project_file'
      });

      const response = await fetch(PROD_FILES_API, {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data' },
        body: formData
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', 'File uploaded successfully');
        setIsFileModalVisible(false);
        setPickedFile(null);
        setFileFormData({ title: '', description: '' });
        fetchProdFiles();
      } else {
        Alert.alert('Error', result.message || 'Upload failed');
      }
    } catch (error) {
      console.error("File Upload Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProdFile = async (fileId) => {
    Alert.alert('Delete File', 'Are you sure you want to delete this file?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            const response = await fetch(`${PROD_FILES_API}?file_id=${fileId}`, {
              method: 'DELETE'
            });
            const result = await response.json();
            if (result.status) fetchProdFiles();
          } catch (e) { Alert.alert('Error', 'Delete failed'); }
        }
      }
    ]);
  };

  const handleConfirmDate = (day) => {
    if (dateTarget === 'transaction') {
      setTransFormData({ ...transFormData, payment_date: day.dateString });
    } else if (dateTarget === 'task_start') {
      setTaskFormData({ ...taskFormData, start_date: day.dateString });
    } else if (dateTarget === 'task_end') {
      setTaskFormData({ ...taskFormData, end_date: day.dateString });
    } else if (dateTarget === 'todo_start') {
      setTodoFormData({ ...todoFormData, start_date: day.dateString });
    } else if (dateTarget === 'todo_end') {
      setTodoFormData({ ...todoFormData, end_date: day.dateString });
    } else if (dateTarget === 'schedule_start') {
      setScheduleFormData({ ...scheduleFormData, start_date: day.dateString });
    } else if (dateTarget === 'schedule_end') {
      setScheduleFormData({ ...scheduleFormData, end_date: day.dateString });
    } else if (dateTarget === 'schedule_pay') {
      setScheduleFormData({ ...scheduleFormData, pay_date: day.dateString });
    } else if (dateTarget === 'record_payment') {
      setPaymentFormData({ ...paymentFormData, payment_date: day.dateString });
    } else if (dateTarget === 'attendance') {
      setAttendanceDate(day.dateString);
      fetchAttendance(day.dateString);
    } else if (dateTarget === 'project_start') {
      setEditProjectFormData({ ...editProjectFormData, start_date: day.dateString });
    } else if (dateTarget === 'project_end') {
      setEditProjectFormData({ ...editProjectFormData, end_date: day.dateString });
    }
    setDatePickerVisibility(false);
  };

  const handleAddTransaction = async () => {
    const { amount, party_id, method, payment_date, notes, party_to_id } = transFormData;

    if (!amount || !party_id) return Alert.alert('Error', 'Amount and Party are required');
    if (selectedTransType === 'Party Payment' && !party_to_id) return Alert.alert('Error', 'Destination Party is required');

    setLoading(true);
    try {
      const payload = {
        project_id: project.id || 1,
        transaction_type: selectedTransType,
        amount: parseFloat(amount),
        party_id: parseInt(party_id),
        payment_method: method,
        payment_date,
        notes
      };

      if (editingTransactionId) {
        payload.transaction_id = editingTransactionId;
      }

      if (selectedTransType === 'Party Payment') {
        payload.party_to = parseInt(party_to_id);
      }

      const response = await fetch(TRANSACTION_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', editingTransactionId ? 'Transaction updated' : 'Transaction added successfully');
        setIsTransFormModalVisible(false);
        setEditingTransactionId(null);
        fetchTransactions();
      } else {
        Alert.alert('Error', result.message || 'Failed to add transaction');
      }
    } catch (error) {
      console.error("Add Transaction Error:", error);
      Alert.alert('Error', 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleEditTransaction = (item) => {
    setEditingTransactionId(item.transaction_id);
    setSelectedTransType(item.type === 'Payment Receipt' ? 'Payment In' : item.type);
    setTransFormData({
      party_id: item.party_id,
      party_to_id: item.party_to_id || '',
      amount: item.amount.toString(),
      method: item.method,
      payment_date: moment(item.payment_date).format('YYYY-MM-DD'),
      notes: item.notes || ''
    });
    setIsTransFormModalVisible(true);
  };

  const handleDeleteTransaction = async (id, type) => {
    Alert.alert('Delete', 'Delete this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${TRANSACTION_API}?transaction_id=${id}&transaction_type=${type}&project_id=${project.id || 1}`, {
              method: 'DELETE'
            });
            const result = await response.json();
            if (result.status) {
              fetchTransactions();
            }
          } catch (error) {
            Alert.alert('Error', 'Delete failed');
          }
        }
      }
    ]);
  };

  const handleStatusUpdate = async (fileId, newStatus) => {
    try {
      const response = await fetch(API_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: categoryMapping[designSubTab],
          id: fileId,
          status: newStatus
        })
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', 'Status updated');
        fetchDesigns();
      }
    } catch (error) {
      Alert.alert('Error', 'Update failed');
    }
  };

  const handleDelete = async (fileId) => {
    Alert.alert('Delete', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_URL}?category=${categoryMapping[designSubTab]}&id=${fileId}`, {
              method: 'DELETE'
            });
            const result = await response.json();
            if (result.status) {
              fetchDesigns();
            }
          } catch (error) {
            Alert.alert('Error', 'Delete failed');
          }
        }
      }
    ]);
  };

  const handleAddTask = async () => {

    if (!taskFormData.title) return Alert.alert('Error', 'Title is required');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('project_id', project.id || 1);
      formData.append('title', taskFormData.title);
      formData.append('description', taskFormData.description || '');
      formData.append('status', taskFormData.status);
      formData.append('start_date', taskFormData.start_date);
      formData.append('end_date', taskFormData.end_date);
      formData.append('progress', taskFormData.progress);

      // Handle assigned_to as array for PHP explode/FIND_IN_SET compatibility
      taskFormData.assigned_to.forEach(id => {
        formData.append('assigned_to[]', id);
      });

      if (editingTaskId) {
        formData.append('task_id', editingTaskId);
      }


      if (pickedTaskFiles.length > 0) {
        pickedTaskFiles.forEach((file, index) => {
          if (file.isExisting) {
            // Keep existing files
            formData.append('existing_files[]', file.path);
          } else {
            // Upload new files
            formData.append('files[]', {
              uri: Platform.OS === 'android' ? file.uri : file.uri.replace('file://', ''),
              type: file.type || 'application/octet-stream',
              name: file.name || `task_file_${index}`
            });
          }
        });
      }


      const response = await fetch(TASK_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData
      });

      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', editingTaskId ? 'Task updated' : 'Task created');
        setIsTaskFormModalVisible(false);
        setEditingTaskId(null);
        setPickedTaskFiles([]);
        fetchTasks();
      } else {
        Alert.alert('Error', result.message || 'Operation failed');
      }
    } catch (error) {
      console.error("Task Save Error:", error);
      Alert.alert('Error', 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    Alert.alert('Delete', 'Delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await fetch(`${TASK_API}?task_id=${taskId}&project_id=${project.id || 1}`, { method: 'DELETE' });
            fetchTasks();
          } catch (e) { Alert.alert('Error', 'Delete failed'); }
        }
      }
    ]);
  };

  const handleUpdateTaskStatus = async (taskId, status, progress) => {
    try {
      await fetch(TASK_API, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task_id: taskId, project_id: project.id || 1, status, progress })
      });
      fetchTasks();
    } catch (e) { }
  };

  const handleAddTodo = async () => {
    if (!todoFormData.title) return Alert.alert('Error', 'Title is required');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('project_id', project.id || 1);
      formData.append('title', todoFormData.title);
      formData.append('description', todoFormData.description || '');
      formData.append('status', todoFormData.status);
      formData.append('start_date', todoFormData.start_date);
      formData.append('end_date', todoFormData.end_date);

      todoFormData.assigned_to.forEach(id => {
        formData.append('assigned_to[]', id);
      });

      if (editingTodoId) {
        formData.append('todo_id', editingTodoId);
      }

      if (pickedFiles.length > 0) {
        pickedFiles.forEach((file, index) => {
          if (file.isExisting) {
            // Send existing file paths to keep
            formData.append('existing_files[]', file.path);
          } else {
            // Upload new files
            formData.append('todo_uploads[]', {
              uri: Platform.OS === 'android' ? file.uri : file.uri.replace('file://', ''),
              type: file.type || 'application/octet-stream',
              name: file.name || `todo_file_${index}`
            });
          }
        });
      }


      const response = await fetch(TODO_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData
      });
      const result = await response.json();

      if (result.status) {
        Alert.alert('Success', editingTodoId ? 'Todo updated' : 'Todo created');
        setIsTodoFormModalVisible(false);
        setEditingTodoId(null);
        setPickedFiles([]);
        setPickedFile(null);
        fetchTodos();
      } else {
        Alert.alert('Error', result.message || 'Operation failed');
      }
    } catch (error) {
      console.error("Todo Save Error:", error);
      Alert.alert('Error', 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTodo = async (todoId) => {
    Alert.alert('Delete', 'Delete this todo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await fetch(`${TODO_API}?todo_id=${todoId}&project_id=${project.id || 1}`, { method: 'DELETE' });
            fetchTodos();
          } catch (e) { Alert.alert('Error', 'Delete failed'); }
        }
      }
    ]);
  };

  // Moved selectors and checkPerm to top of component

  const allTabs = [
    'Overview',
    'Designs',
    'Estimate',
    'Party',
    'Transaction',
    'To-do',
    'Tasks',
    'Payment Schedule',
    'Material',
    'Attendance',
    'Files'
  ];

  const tabs = allTabs.filter(tab => {
    if (tab === 'Overview') return checkPerm('overview_menu');
    if (tab === 'Designs') return checkPerm('designs_menu');
    if (tab === 'Estimate') return checkPerm('estimate_menu');
    if (tab === 'Party') return checkPerm('party_menu');
    if (tab === 'Transaction') return checkPerm('transactions_menu');
    if (tab === 'To-do') return checkPerm('todo_menu');
    if (tab === 'Tasks') return checkPerm('tasks_menu');
    if (tab === 'Payment Schedule') return checkPerm('payment_schedule');
    if (tab === 'Material') return checkPerm('material_menu');
    if (tab === 'Attendance') return checkPerm('attendance_menu');
    if (tab === 'Files') return checkPerm('files_menu');
    return true;
  });

  const chartConfig = {
    backgroundGradientFrom: "#FFFFFF",
    backgroundGradientFromOpacity: 1,
    backgroundGradientTo: "#FFFFFF",
    backgroundGradientToOpacity: 1,
    color: (opacity = 1) => `rgba(44, 62, 80, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false
  };

  const pieData = [
    { name: "Todos", population: 21, color: P.danger, legendFontColor: P.subText, legendFontSize: 12 },
    { name: "Tasks", population: 7, color: P.success, legendFontColor: P.subText, legendFontSize: 12 },
    { name: "Remaining", population: 72, color: P.warning, legendFontColor: P.subText, legendFontSize: 12 }
  ];

  // Helper for Status Badge
  const StatusBadge = ({ status }) => {
    let bg = P.border;
    let color = P.subText;

    if (status === 'Approved') { bg = '#E8F5E9'; color = P.success; }
    if (status === 'Rejected') { bg = '#FFEBEE'; color = P.danger; }
    if (status === 'Pending') { bg = '#FFF3E0'; color = P.warning; }

    return (
      <View style={{ backgroundColor: bg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start' }}>
        <Text caption2 style={{ color, fontWeight: '700' }}>{status}</Text>
      </View>
    );
  };

  const openAddModal = (type) => {
    setAddModalType(type);
    setIsAddModalVisible(true);
    setPickedFile(null);
    setUploadFormData({ title: '', description: '', status: 'pending' });
  };

  const renderEditProjectModal = () => (
    <Modal visible={isEditProjectModalVisible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { height: '90%' }]}>
          <View style={styles.modalHeader}>
            <Text headline bold style={{ color: P.text }}>Edit Project Details</Text>
            <TouchableOpacity onPress={() => setIsEditProjectModalVisible(false)}>
              <Icon name="times" size={18} color={P.subText} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
            <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>PROJECT NAME *</Text>
            <TextInput
              style={styles.modalInput}
              value={editProjectFormData.name}
              onChangeText={t => setEditProjectFormData({ ...editProjectFormData, name: t })}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 }}>
              <View style={{ width: '48%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>BUDGET (₹)</Text>
                <TextInput
                  keyboardType="numeric"
                  style={styles.modalInput}
                  value={editProjectFormData.project_budget?.toString()}
                  onChangeText={t => setEditProjectFormData({ ...editProjectFormData, project_budget: t })}
                />
              </View>
              <View style={{ width: '48%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>STATUS</Text>
                <DropdownField
                  value={editProjectFormData.status}
                  options={['Proposed', 'In-Progress', 'On-Hold', 'Completed', 'Cancelled']}
                  onSelect={s => setEditProjectFormData({ ...editProjectFormData, status: s })}
                />
              </View>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 }}>
              <View style={{ width: '48%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>START DATE</Text>
                <TouchableOpacity
                  style={[styles.modalInput, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                  onPress={() => { setDateTarget('project_start'); setDatePickerVisibility(true); }}
                >
                  <Text body2 style={{ color: P.text }}>{editProjectFormData.start_date || 'YYYY-MM-DD'}</Text>
                  <Icon name="calendar-alt" size={14} color={P.subText} />
                </TouchableOpacity>
              </View>
              <View style={{ width: '48%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>END DATE</Text>
                <TouchableOpacity
                  style={[styles.modalInput, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                  onPress={() => { setDateTarget('project_end'); setDatePickerVisibility(true); }}
                >
                  <Text body2 style={{ color: P.text }}>{editProjectFormData.end_date || 'YYYY-MM-DD'}</Text>
                  <Icon name="calendar-alt" size={14} color={P.subText} />
                </TouchableOpacity>
              </View>
            </View>

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>ADDRESS</Text>
            <TextInput
              multiline
              style={[styles.modalInput, { height: 60, textAlignVertical: 'top' }]}
              value={editProjectFormData.project_address}
              onChangeText={t => setEditProjectFormData({ ...editProjectFormData, project_address: t })}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 }}>
              <View style={{ width: '30%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>PLOT AREA</Text>
                <TextInput
                  style={styles.modalInput}
                  value={editProjectFormData.plot_area?.toString()}
                  onChangeText={t => setEditProjectFormData({ ...editProjectFormData, plot_area: t })}
                />
              </View>
              <View style={{ width: '30%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>BUILT-UP</Text>
                <TextInput
                  style={styles.modalInput}
                  value={editProjectFormData.built_up_area?.toString()}
                  onChangeText={t => setEditProjectFormData({ ...editProjectFormData, built_up_area: t })}
                />
              </View>
              <View style={{ width: '30%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>FLOORS</Text>
                <TextInput
                  style={styles.modalInput}
                  value={editProjectFormData.floors?.toString()}
                  onChangeText={t => setEditProjectFormData({ ...editProjectFormData, floors: t })}
                />
              </View>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 }}>
              <View style={{ width: '48%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>PROGRESS (%)</Text>
                <TextInput
                  keyboardType="numeric"
                  style={styles.modalInput}
                  value={editProjectFormData.project_progress?.toString()}
                  onChangeText={t => setEditProjectFormData({ ...editProjectFormData, project_progress: t })}
                />
              </View>
              <View style={{ width: '48%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>MANAGER NO.</Text>
                <TextInput
                  keyboardType="phone-pad"
                  style={styles.modalInput}
                  value={editProjectFormData.manager_number}
                  onChangeText={t => setEditProjectFormData({ ...editProjectFormData, manager_number: t })}
                />
              </View>
            </View>

            <View style={{ width: '100%', marginTop: 15 }}>
              <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>PACKAGE</Text>
              <DropdownField
                value={editProjectFormData.package}
                options={packages.map(p => p.package_name)}
                onSelect={s => setEditProjectFormData({ ...editProjectFormData, package: s })}
              />
            </View>

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>HOW IT STARTED</Text>
            <TextInput
              style={styles.modalInput}
              value={editProjectFormData.how_it_started}
              onChangeText={t => setEditProjectFormData({ ...editProjectFormData, how_it_started: t })}
            />

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>DESCRIPTION</Text>
            <TextInput
              multiline
              style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
              value={editProjectFormData.description}
              onChangeText={t => setEditProjectFormData({ ...editProjectFormData, description: t })}
            />
          </ScrollView>
          <View style={styles.modalFooter}>
            <Button full onPress={handleUpdateProject} loading={loading}>Update Project</Button>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderProjectOptionsModal = () => (
    <Modal visible={isProjectOptionsVisible} transparent animationType="fade">
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={() => setIsProjectOptionsVisible(false)}
      >
        <View style={[styles.modalContent, { height: 'auto', paddingBottom: 40 }]}>
          <Text headline bold style={{ color: P.text, marginBottom: 20 }}>Project Options</Text>
          <TouchableOpacity
            style={[styles.listItem, { borderBottomWidth: 1 }]}
            onPress={() => {
              setIsProjectOptionsVisible(false);
              setEditProjectFormData({
                name: projectData?.name || '',
                project_budget: projectData?.project_budget || '',
                start_date: projectData?.start_date || '',
                end_date: projectData?.end_date || '',
                status: projectData?.status || '',
                project_address: projectData?.project_address || '',
                plot_area: projectData?.plot_area || '',
                built_up_area: projectData?.built_up_area || '',
                floors: projectData?.floors || '',
                package: projectData?.package || '',
                how_it_started: projectData?.how_it_started || '',
                project_progress: projectData?.project_progress || '',
                description: projectData?.description || '',
                manager_number: projectData?.manager_number || ''
              });
              setIsEditProjectModalVisible(true);
            }}
          >
            <Icon name="edit" size={16} color={P.primary} />
            <Text body2 style={{ marginLeft: 15, color: P.text }}>Edit Project Details</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.listItem}
            onPress={() => setIsProjectOptionsVisible(false)}
          >
            <Icon name="times" size={16} color={P.accent} />
            <Text body2 style={{ marginLeft: 15, color: P.accent }}>Close</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const renderOverview = () => {
    if (!overviewData) return (
      <View style={{ padding: 20, alignItems: 'center' }}>
        <ActivityIndicator size="large" color={P.primary} />
        <Text caption1 style={{ color: P.subText, marginTop: 10 }}>Loading Dashboard...</Text>
      </View>
    );

    const { project: p, statistics: s, recent_activities: activities, recent_payments: payments } = overviewData;

    const chartConfig = {
      backgroundGradientFrom: "#FFF",
      backgroundGradientTo: "#FFF",
      color: (opacity = 1) => `rgba(44, 62, 80, ${opacity})`,
      labelColor: (opacity = 1) => `rgba(127, 140, 141, ${opacity})`,
    };

    const formatCurrency = (val) => {
      if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)}Cr`;
      if (val >= 100000) return `₹${(val / 100000).toFixed(2)}L`;
      return `₹${val.toLocaleString()}`;
    };

    return (
      <View style={{ paddingBottom: 50 }}>
        {/* Project Snapshot KPIs */}
        <View style={styles.gridContainer}>
          <View style={[styles.kpiCard, { borderLeftColor: P.info }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text title2 bold style={{ color: P.text }}>{s.tasks.progress_percentage}%</Text>
              <Icon name="tasks" size={16} color={P.info} />
            </View>
            <Text caption2 style={{ color: P.subText, marginTop: 4 }}>Work Progress</Text>
          </View>

          <View style={[styles.kpiCard, { borderLeftColor: P.success }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text title2 bold style={{ color: P.text }}>{formatCurrency(s.finance.budget)}</Text>
              <Icon name="wallet" size={16} color={P.success} />
            </View>
            <Text caption2 style={{ color: P.subText, marginTop: 4 }}>Total Budget</Text>
          </View>

          <View style={[styles.kpiCard, { borderLeftColor: P.warning }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text title2 bold style={{ color: P.text }}>{s.tasks.total}</Text>
              <Icon name="list-check" size={16} color={P.warning} />
            </View>
            <Text caption2 style={{ color: P.subText, marginTop: 4 }}>Total Tasks</Text>
          </View>

          <View style={[styles.kpiCard, { borderLeftColor: P.accent }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text title2 bold style={{ color: P.text }}>{formatCurrency(s.materials.total_cost)}</Text>
              <Icon name="boxes" size={16} color={P.accent} />
            </View>
            <Text caption2 style={{ color: P.subText, marginTop: 4 }}>Material Cost</Text>
          </View>
        </View>

        {/* Financial Health Section */}
        <View style={styles.sectionContainer}>
          <Text headline bold style={{ color: P.text, marginBottom: 15 }}>Financial Health</Text>

          <View style={{ marginBottom: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text caption1 style={{ color: P.subText }}>Budget Utilized</Text>
              <Text caption1 bold style={{ color: P.text }}>
                {formatCurrency(s.finance.payments_out.total)} / {formatCurrency(s.finance.budget)}
              </Text>
            </View>
            <View style={styles.progressContainer}>
              <View style={[styles.progressFill, {
                width: `${Math.min(100, (s.finance.payments_out.total / s.finance.budget) * 100)}%`,
                backgroundColor: P.accent
              }]} />
            </View>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text caption2 style={{ color: P.subText }}>Payment In</Text>
              <Text body2 bold style={{ color: P.success }}>{formatCurrency(s.finance.payments_in.total)}</Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center', borderLeftWidth: 1, borderRightWidth: 1, borderColor: P.border }}>
              <Text caption2 style={{ color: P.subText }}>Payment Out</Text>
              <Text body2 bold style={{ color: P.danger }}>{formatCurrency(s.finance.payments_out.total)}</Text>
            </View>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <Text caption2 style={{ color: P.subText }}>Cash Flow</Text>
              <Text body2 bold style={{ color: P.info }}>{formatCurrency(s.finance.net_cash_flow.total)}</Text>
            </View>
          </View>
        </View>

        {/* Task Analytics */}
        <View style={styles.sectionContainer}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
            <Text headline bold style={{ color: P.text }}>Task Distribution</Text>
            <View style={[styles.statusBadge, { backgroundColor: P.success + '15' }]}>
              <Text caption2 bold style={{ color: P.success }}>{s.tasks.progress_percentage}% Done</Text>
            </View>
          </View>

          <PieChart
            data={[
              { name: "Done", population: s.tasks.completed, color: P.success, legendFontColor: P.subText, legendFontSize: 11 },
              { name: "Live", population: s.tasks.in_progress, color: P.info, legendFontColor: P.subText, legendFontSize: 11 },
              { name: "Pending", population: s.tasks.not_started, color: '#E0E6ED', legendFontColor: P.subText, legendFontSize: 11 },
              { name: "Delayed", population: s.tasks.delayed, color: P.danger, legendFontColor: P.subText, legendFontSize: 11 }
            ]}
            width={width - 80}
            height={160}
            chartConfig={chartConfig}
            accessor={"population"}
            backgroundColor={"transparent"}
            paddingLeft={"0"}
            center={[10, 0]}
            absolute
          />
        </View>

        {/* 2-Column Section for Attendance & Recent Activity */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={[styles.sectionContainer, { width: '48%' }]}>
            <Text caption1 bold style={{ color: P.text, marginBottom: 12 }}>Daily Attendance</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
              <View style={[styles.iconBox, { backgroundColor: P.info + '15' }]}>
                <Icon name="users" size={14} color={P.info} />
              </View>
              <View style={{ marginLeft: 10 }}>
                <Text caption2 style={{ color: P.subText }}>Staff</Text>
                <Text body2 bold>{s.attendance.staff.present}/{s.attendance.staff.total}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[styles.iconBox, { backgroundColor: P.warning + '15' }]}>
                <Icon name="hard-hat" size={14} color={P.warning} />
              </View>
              <View style={{ marginLeft: 10 }}>
                <Text caption2 style={{ color: P.subText }}>Labour</Text>
                <Text body2 bold>{s.attendance.labour.present}/{s.attendance.labour.total}</Text>
              </View>
            </View>
          </View>

          <View style={[styles.sectionContainer, { width: '48%' }]}>
            <Text caption1 bold style={{ color: P.text, marginBottom: 12 }}>Project Info</Text>
            <Text caption2 style={{ color: P.subText }}>Built Area</Text>
            <Text body2 bold style={{ marginBottom: 8 }}>{p.built_up_area || 'N/A'}</Text>
            <Text caption2 style={{ color: P.subText }}>Floors</Text>
            <Text body2 bold>{p.floors} Floors</Text>
          </View>
        </View>

        {/* Recent Activity Feed */}
        <View style={styles.sectionContainer}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
            <Text headline bold style={{ color: P.text }}>Recent Activities</Text>
            <TouchableOpacity onPress={() => setSelectedTab('Tasks')}>
              <Text caption1 bold style={{ color: P.info }}>View All</Text>
            </TouchableOpacity>
          </View>
          {activities.length > 0 ? activities.map((act, i) => (
            <View key={act.id} style={[styles.activityItem, i === activities.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={[styles.dot, { backgroundColor: act.status === 'completed' ? P.success : P.warning }]} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text caption1 bold style={{ color: P.text }} numberOfLines={1}>{act.title}</Text>
                <Text caption2 style={{ color: P.subText }}>{moment(act.created_at).fromNow()}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: (act.status === 'completed' ? P.success : P.warning) + '15' }]}>
                <Text caption2 style={{ color: act.status === 'completed' ? P.success : P.warning, textTransform: 'capitalize' }}>{act.status.replace('_', ' ')}</Text>
              </View>
            </View>
          )) : (
            <Text caption1 style={{ color: P.subText, textAlign: 'center', padding: 10 }}>No recent activities</Text>
          )}
        </View>

        {/* Recent Payments Feed */}
        <View style={styles.sectionContainer}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
            <Text headline bold style={{ color: P.text }}>Recent Payments</Text>
            <TouchableOpacity onPress={() => setSelectedTab('Transaction')}>
              <Text caption1 bold style={{ color: P.info }}>View All</Text>
            </TouchableOpacity>
          </View>
          {payments.length > 0 ? payments.map((pay, i) => (
            <View key={i} style={[styles.activityItem, i === payments.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={[styles.iconBox, { backgroundColor: pay.type.includes('In') ? P.success + '15' : P.danger + '15' }]}>
                <Icon name={pay.type.includes('In') ? "arrow-down" : "arrow-up"} size={12} color={pay.type.includes('In') ? P.success : P.danger} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text caption1 bold style={{ color: P.text }}>{pay.party_name}</Text>
                <Text caption2 style={{ color: P.subText }}>{pay.method} • {moment(pay.payment_date).format('DD MMM')}</Text>
              </View>
              <Text body2 bold style={{ color: pay.type.includes('In') ? P.success : P.danger }}>
                {pay.type.includes('In') ? '+' : '-'}{formatCurrency(parseFloat(pay.amount))}
              </Text>
            </View>
          )) : (
            <Text caption1 style={{ color: P.subText, textAlign: 'center', padding: 10 }}>No recent payments</Text>
          )}
        </View>
      </View>
    );
  };

  const pickDocument = async () => {
    // Safety check: verify native module is linked
    if (!DocumentPicker || typeof DocumentPicker.pickSingle !== 'function') {
      Alert.alert(
        'Setup Required',
        'The mobile app needs to be REBUILT to enable file picking. Please run:\nnpx react-native run-android\n(or run-ios for Apple devices)'
      );
      return;
    }

    try {
      const results = await DocumentPicker.pick({
        type: [types.pdf, types.images, types.allFiles],
        allowMultiSelection: true
      });
      setPickedFiles(prev => [...prev, ...results]);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        // User cancelled the picker
      } else {
        console.error("Picker Error:", err);
        Alert.alert('Error', 'Unable to open file picker');
      }
    }
  };

  const pickTaskFiles = async () => {
    if (!DocumentPicker || typeof DocumentPicker.pick !== 'function') {
      Alert.alert('Setup Required', 'The mobile app needs to be REBUILT to enable multi-file picking.');
      return;
    }
    try {
      const results = await DocumentPicker.pick({
        type: [types.pdf, types.images, types.allFiles],
        allowMultiSelection: true,
      });
      setPickedTaskFiles(prev => [...prev, ...results]);
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        console.error("Picker Error:", err);
      }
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

  const launchImagePicker = async (source, targetModule = 'todo') => {
    if (source === 'camera') {
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
        return;
      }
    }

    const options = {
      mediaType: 'photo',
      quality: 0.8,
      saveToPhotos: false,
      includeBase64: false,
    };

    const callback = (result) => {
      if (result.didCancel) return;
      if (result.errorCode) {
        Alert.alert('Error', result.errorMessage || 'Camera/Gallery error');
        return;
      }
      if (result.assets && result.assets.length > 0) {
        const newAssets = result.assets.map(asset => ({
          uri: asset.uri,
          name: asset.fileName || `IMG_${Date.now()}_${Math.floor(Math.random() * 1000)}.jpg`,
          type: asset.type || 'image/jpeg',
          size: asset.fileSize,
        }));

        if (targetModule === 'task') {
          setPickedTaskFiles(prev => [...prev, ...newAssets]);
        } else {
          setPickedFiles(prev => [...prev, ...newAssets]);
          // Also update pickedFile for any legacy single-file logic
          setPickedFile(newAssets[0]);
        }
      }
    };

    if (source === 'camera') {
      launchCamera(options, callback);
    } else {
      launchImageLibrary(options, callback);
    }
  };

  const handleUpload = async () => {
    if (!uploadFormData.title) return Alert.alert('Error', 'Title is required');
    if (!pickedFile) return Alert.alert('Error', 'Please select a file');

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('category', selectedTab === 'Files' ? 'other' : categoryMapping[designSubTab]);
      formData.append('project_id', project.id || 1);
      formData.append('title', uploadFormData.title);
      formData.append('description', uploadFormData.description || '');
      formData.append('status', uploadFormData.status || 'pending');

      pickedFiles.forEach((file, index) => {
        formData.append('file[]', {
          uri: Platform.OS === 'android' ? file.uri : file.uri.replace('file://', ''),
          type: file.type || 'application/octet-stream',
          name: file.name || `document_${index}`
        });
      });

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', 'File(s) uploaded successfully');
        setIsAddModalVisible(false);
        setPickedFiles([]);
        setPickedFile(null);
        fetchDesigns();
      } else {
        Alert.alert('Error', result.message || 'Upload failed');
      }
    } catch (error) {
      console.error("Upload Error:", error);
      Alert.alert('Error', 'An error occurred during upload');
    } finally {
      setLoading(false);
    }
  };

  const renderDesigns = () => (
    <View style={styles.contentBlock}>
      {/* Toolbar - Only show for Designs tab */}
      {selectedTab === 'Designs' && (
        <View style={styles.toolbar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
            {designSubTabs.map((tab, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setDesignSubTab(tab)}
                style={[styles.pillTab, designSubTab === tab && styles.pillTabActive]}
              >
                <Text caption1 style={{ color: designSubTab === tab ? '#FFF' : P.subText, fontWeight: designSubTab === tab ? '600' : '400' }}>{tab}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {checkPerm('designs', 'add') && (
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => openAddModal(selectedTab === 'Files' ? 'Document' : 'Design')}
            >
              <Icon name="plus" size={12} color="#FFF" />
              <Text caption2 bold style={{ color: '#FFF', marginLeft: 6 }}>Add</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {selectedTab === 'Files' && (
        <View style={[styles.toolbar, { borderBottomWidth: 0 }]}>
          <Text headline bold style={{ color: P.text }}>Project Documents</Text>
          {checkPerm('files', 'add') && (
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => openAddModal('Document')}
            >
              <Icon name="plus" size={12} color="#FFF" />
              <Text caption2 bold style={{ color: '#FFF', marginLeft: 6 }}>Upload</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {loading && !refreshing ? (
        <ActivityIndicator color={P.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={designs}
          keyExtractor={(item) => item.id?.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', marginTop: 50 }}>
              <Icon name="folder-open" size={40} color={P.border} />
              <Text body2 style={{ color: P.subText, marginTop: 10 }}>No designs found in {designSubTab}</Text>
            </View>
          }
          renderItem={({ item }) => {
            const fileStatus = item.status || item.file_status || 'Pending';
            const fileName = item.file_name || item.title || 'Untitled File';
            const fileType = item.file_path?.split('.').pop().toLowerCase();

            return (
              <View style={styles.listItem}>
                <TouchableOpacity
                  style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}
                  onPress={() => {
                    // Corrected to use the user's latest specified admin path
                    const baseUrl = 'https://buildncraft.in/admin/';
                    const fileUrl = item.file_path ? `${baseUrl}${item.file_path}` : `${baseUrl}${item.file_name}`;
                    Linking.openURL(fileUrl).catch(err => console.error("Couldn't load page", err));
                  }}
                >
                  <View style={[styles.fileIcon, { backgroundColor: P.primary + '10' }]}>
                    <Icon
                      name={fileType === 'pdf' ? 'file-pdf' : ['jpg', 'jpeg', 'png'].includes(fileType) ? 'file-image' : 'file-alt'}
                      size={16}
                      color={P.primary}
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text caption1 bold style={{ color: P.text }} numberOfLines={1}>{fileName}</Text>
                    <Text caption2 style={{ color: P.subText, fontSize: 10 }}>{moment(item.updated_at).format('DD MMM, YYYY')}</Text>
                  </View>
                </TouchableOpacity>

                <View style={{ width: 100, alignItems: 'center' }}>
                  <StatusBadge status={fileStatus} />
                </View>

                <View style={styles.actionRow}>
                  {checkPerm('designs', 'edit') && (
                    <TouchableOpacity style={styles.miniAction} onPress={() => {
                      const next = fileStatus === 'Approved' ? 'Rejected' : 'Approved';
                      handleStatusUpdate(item.id, next);
                    }}>
                      <Icon name="sync-alt" size={12} color={P.info} />
                    </TouchableOpacity>
                  )}
                  {checkPerm('designs', 'delete') && (
                    <TouchableOpacity style={[styles.miniAction, { marginLeft: 10 }]} onPress={() => handleDelete(item.id)}>
                      <Icon name="trash-alt" size={12} color={P.accent} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );

  const renderParties = () => (
    <View style={{ flex: 1 }}>
      {/* Summary Section */}
      <View style={{ marginBottom: 20 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
          <AnalyticCard
            label="Total"
            count={projectPartiesSummary?.total || 0}
            icon="users"
            color={P.primary}
            bg={P.primary + '15'}
          />
          <AnalyticCard
            label="Vendors"
            count={projectPartiesSummary?.vendors || 0}
            icon="user-tie"
            color={P.info}
            bg={P.info + '15'}
          />
          <AnalyticCard
            label="Staff"
            count={projectPartiesSummary?.staff || 0}
            icon="user-shield"
            color={P.success}
            bg={P.success + '15'}
          />
          <AnalyticCard
            label="Labour"
            count={projectPartiesSummary?.labour || 0}
            icon="hard-hat"
            color={P.warning}
            bg={P.warning + '15'}
          />
          <AnalyticCard
            label="Clients"
            count={projectPartiesSummary?.clients || 0}
            icon="user-check"
            color={P.accent}
            bg={P.accent + '15'}
          />
        </ScrollView>
      </View>

      <View style={styles.toolbar}>
        <View>
          <Text headline bold style={{ color: P.text }}>Members</Text>
          <Text caption2 style={{ color: P.subText }}>{projectParties.length} Associates</Text>
        </View>

      </View>

      <View style={{ marginBottom: 15 }}>
        <TextInput
          style={[styles.modalInput, { height: 50 }]}
          placeholder="Search associates..."
          value={partySearch}
          onChangeText={setPartySearch}
          iconRight={<Icon name="search" size={14} color={P.subText} />}
        />
      </View>

      {loading && !refreshing ? (
        <ActivityIndicator color={P.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={projectParties.filter(p =>
            p.party_name?.toLowerCase().includes(partySearch.toLowerCase()) ||
            p.party_type_name?.toLowerCase().includes(partySearch.toLowerCase())
          )}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchProjectParties(); }} />}
          renderItem={({ item, index }) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.9}
              onPress={() => navigation.navigate('PartyFinanceDetails', { party: item })}
            >
              <View style={styles.cardHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                  <View style={styles.indexBadge}>
                    <Text caption2 bold style={{ color: P.subText }}>{index + 1}</Text>
                  </View>
                  <View style={[styles.avatarPlaceholder, { backgroundColor: P.primary + '10' }]}>
                    <Text headline bold style={{ color: P.primary }}>{item.party_name.charAt(0)}</Text>
                  </View>
                  <View style={{ marginLeft: 10, flex: 1 }}>
                    <Text headline bold style={{ color: P.text }} numberOfLines={1}>{item.party_name}</Text>
                    <Text overline style={{ color: P.subText }}>{item.party_type_name}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.statsGrid}>
                <View style={[styles.statBox, { alignItems: 'flex-start' }]}>
                  <Text caption2 style={{ color: P.subText, marginBottom: 4 }}>In / Out</Text>
                  <Text caption2 bold style={{ color: P.success }}>In: ₹{item.total_in.toLocaleString()}</Text>
                  <Text caption2 bold style={{ color: P.accent }}>Out: ₹{item.total_out.toLocaleString()}</Text>
                </View>

                <View style={[styles.statBox, { alignItems: 'center' }]}>
                  <Text caption2 style={{ color: P.subText, marginBottom: 4 }}>Balance</Text>
                  <View style={[styles.badge, { backgroundColor: item.balance >= 0 ? P.success : P.accent }]}>
                    <Text caption2 bold style={{ color: '#FFF' }}>₹{item.balance.toLocaleString()}</Text>
                  </View>
                </View>

                <View style={[styles.statBox, { alignItems: 'flex-end' }]}>
                  <Text caption2 style={{ color: P.subText, marginBottom: 4 }}>GRN Value</Text>
                  <Text caption2 bold style={{ color: P.info }}>₹{item.total_grn.toLocaleString()}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Icon name="users" size={40} color={P.border} />
              <Text body2 style={{ color: P.subText, marginTop: 10 }}>No associates found for this project.</Text>
            </View>
          }
        />
      )}
    </View>
  );

  const renderTasks = () => (
    <View style={{ flex: 1 }}>
      <View style={{ marginBottom: 20 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
          <AnalyticCard label="Total" count={taskSummary?.total || 0} icon="tasks" color={P.primary} bg={P.primary + '15'} />
          <AnalyticCard label="In-Progress" count={taskSummary?.in_progress || 0} icon="spinner" color={P.info} bg={P.info + '15'} />
          <AnalyticCard label="Completed" count={taskSummary?.completed || 0} icon="check-circle" color={P.success} bg={P.success + '15'} />
          <AnalyticCard label="Delayed" count={taskSummary?.delayed || 0} icon="clock" color={P.danger} bg={P.danger + '15'} />
        </ScrollView>
      </View>

      <View style={styles.toolbar}>
        <View>
          <Text headline bold style={{ color: P.text }}>Project Tasks</Text>
          <Text caption2 style={{ color: P.subText }}>{tasks.length} Active Items</Text>
        </View>
        {checkPerm('tasks', 'add') && (
          <TouchableOpacity style={styles.addButton} onPress={() => {
            setEditingTaskId(null);
            setTaskFormData({
              title: '', description: '', assigned_to: [], status: 'not_started',
              start_date: moment().format('YYYY-MM-DD'), end_date: moment().format('YYYY-MM-DD'), progress: 0
            });
            setPickedTaskFiles([]);
            setIsTaskFormModalVisible(true);
          }}>
            <Icon name="plus" size={12} color="#FFF" />
            <Text caption2 bold style={{ color: '#FFF', marginLeft: 6 }}>Task</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ marginBottom: 15 }}>
        <TextInput
          style={[styles.modalInput, { height: 50 }]}
          placeholder="Search projects tasks..."
          value={taskSearch}
          onChangeText={setTaskSearch}
          iconRight={<Icon name="search" size={14} color={P.subText} />}
        />
      </View>

      <FlatList
        data={tasks.filter(t => t.title?.toLowerCase().includes(taskSearch.toLowerCase()))}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Text body2 bold style={{ color: P.text }}>{item.title}</Text>
                <Text caption2 style={{ color: P.subText }}>{item.assignees || 'Unassigned'}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: item.status === 'completed' ? P.success : item.status === 'delayed' ? P.danger : P.info }]}>
                <Text overline bold style={{ color: '#FFF' }}>{item.status?.toUpperCase()?.replace('_', ' ')}</Text>
              </View>
            </View>
            <View style={{ marginTop: 15 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                <Text overline style={{ color: P.subText }}>Progress</Text>
                <Text overline bold style={{ color: P.text }}>{item.progress}%</Text>
              </View>
              <View style={{ height: 4, backgroundColor: P.border, borderRadius: 2 }}>
                <View style={{ width: `${item.progress}%`, height: '100%', backgroundColor: P.primary, borderRadius: 2 }} />
              </View>
            </View>

            {/* Documents Section */}
            {(item.file_url || item.file_urls) && (
              <View style={{ marginTop: 15, borderTopWidth: 1, borderTopColor: P.border + '30', paddingTop: 10 }}>
                <Text overline bold style={{ color: P.subText, marginBottom: 8 }}>Documents</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {(() => {
                    const rawDocs = item.file_urls || item.file_url || '';
                    const docs = Array.isArray(rawDocs) ? rawDocs : (typeof rawDocs === 'string' ? rawDocs.split(',') : []);

                    return docs.filter(url => url.trim()).map((url, idx) => {
                      let fullUrl = url.trim();
                      if (!fullUrl.startsWith('http')) {
                        fullUrl = `https://buildncraft.in/admin/${fullUrl}`;
                      }
                      return (
                        <TouchableOpacity
                          key={idx}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            backgroundColor: P.bg,
                            padding: 6,
                            borderRadius: 6,
                            marginRight: 10,
                            borderWidth: 1,
                            borderColor: P.border
                          }}
                          onPress={() => Linking.openURL(fullUrl)}
                        >
                          <Icon name={fullUrl.toLowerCase().endsWith('.pdf') ? 'file-pdf' : 'file-image'} size={12} color={P.primary} />
                          <Text overline style={{ color: P.text, marginLeft: 5 }}>View {idx + 1}</Text>
                        </TouchableOpacity>
                      );
                    });
                  })()}
                </ScrollView>
              </View>
            )}

            <View style={[styles.actionRow, { marginTop: 15, width: '100%' }]}>
              {checkPerm('tasks', 'edit') && (
                <TouchableOpacity style={styles.miniAction} onPress={() => {
                  setEditingTaskId(item.id);
                  setTaskFormData({
                    title: item.title, description: item.description,
                    assigned_to: item.assigned_to ? item.assigned_to.split(',') : [],
                    status: item.status, start_date: item.start_date, end_date: item.end_date, progress: item.progress
                  });

                  // Handle existing multiple files
                  if (item.file_url || item.file_urls) {
                    const rawDocs = item.file_urls || item.file_url || '';
                    const urls = Array.isArray(rawDocs) ? rawDocs : (typeof rawDocs === 'string' ? rawDocs.split(',') : []);
                    const paths = item.file_path ? item.file_path.split(',') : [];
                    const existingFiles = urls.filter(u => u.trim()).map((url, index) => {
                      let fullUrl = url.trim();
                      if (!fullUrl.startsWith('http')) {
                        fullUrl = `https://buildncraft.in/admin/${fullUrl}`;
                      }
                      return {
                        uri: fullUrl,
                        path: paths[index] || fullUrl.split('admin/').pop(),
                        name: (paths[index] || fullUrl).split('/').pop(),
                        type: fullUrl.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
                        isExisting: true
                      };
                    });
                    setPickedTaskFiles(existingFiles);
                  } else {
                    setPickedTaskFiles([]);
                  }
                  setIsTaskFormModalVisible(true);
                }}>
                  <Icon name="pen" size={12} color={P.info} />
                </TouchableOpacity>
              )}
              {checkPerm('tasks', 'delete') && (
                <TouchableOpacity style={[styles.miniAction, { marginLeft: 10 }]} onPress={() => handleDeleteTask(item.id)}>
                  <Icon name="trash-alt" size={12} color={P.accent} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      />
    </View>
  );

  const renderTodos = () => (
    <View style={{ flex: 1 }}>
      <View style={{ marginBottom: 20 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
          <AnalyticCard label="Total" count={todoSummary?.total || 0} icon="list-ul" color={P.primary} bg={P.primary + '15'} />
          <AnalyticCard label="In-Progress" count={todoSummary?.in_progress || 0} icon="spinner" color={P.info} bg={P.info + '15'} />
          <AnalyticCard label="Completed" count={todoSummary?.completed || 0} icon="check-square" color={P.success} bg={P.success + '15'} />
          <AnalyticCard label="Delayed" count={todoSummary?.delayed || 0} icon="clock" color={P.danger} bg={P.danger + '15'} />
        </ScrollView>
      </View>

      <View style={styles.toolbar}>
        <View>
          <Text headline bold style={{ color: P.text }}>Project To-do</Text>
          <Text caption2 style={{ color: P.subText }}>{todos.length} Items</Text>
        </View>
        {checkPerm('todo', 'add') && (
          <TouchableOpacity style={styles.addButton} onPress={() => {
            setEditingTodoId(null);
            setTodoFormData({
              title: '', description: '', assigned_to: [], status: 'not_started',
              start_date: moment().format('YYYY-MM-DD'), end_date: moment().format('YYYY-MM-DD')
            });
            setPickedFiles([]);
            setIsTodoFormModalVisible(true);
          }}>
            <Icon name="plus" size={12} color="#FFF" />
            <Text caption2 bold style={{ color: '#FFF', marginLeft: 6 }}>To-do</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ marginBottom: 15 }}>
        <TextInput
          style={[styles.modalInput, { height: 50 }]}
          placeholder="Search items..."
          value={todoSearch}
          onChangeText={setTodoSearch}
          iconRight={<Icon name="search" size={14} color={P.subText} />}
        />
      </View>

      <FlatList
        data={todos.filter(t => t.title?.toLowerCase().includes(todoSearch.toLowerCase()))}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Text body2 bold style={{ color: P.text }}>{item.title}</Text>
                <Text caption2 style={{ color: P.subText }}>{item.assignees || 'Unassigned'}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: item.status === 'completed' ? P.success : item.status === 'delayed' ? P.danger : item.status === 'in_progress' ? P.info : P.warning }]}>
                <Text overline bold style={{ color: '#FFF' }}>{item.status?.toUpperCase()?.replace('_', ' ')}</Text>
              </View>
            </View>

            {item.description ? (
              <Text caption1 style={{ color: P.subText, marginTop: 10 }}>{item.description}</Text>
            ) : null}

            {item.file_url && (
              <View style={{ marginTop: 15, borderTopWidth: 1, borderTopColor: P.border + '30', paddingTop: 10 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {item.file_url.split(',').map((url, idx) => {
                    let fullUrl = url.trim();
                    if (!fullUrl.startsWith('http')) {
                      fullUrl = `https://buildncraft.in/admin/${fullUrl}`;
                    }
                    return (
                      <TouchableOpacity
                        key={idx}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          backgroundColor: P.bg,
                          padding: 8,
                          borderRadius: 6,
                          borderWidth: 1,
                          borderColor: P.border,
                          marginRight: 10
                        }}
                        onPress={() => Linking.openURL(fullUrl)}
                      >
                        <Icon name={fullUrl.toLowerCase().endsWith('.pdf') ? 'file-pdf' : 'file-image'} size={14} color={P.primary} />
                        <Text caption2 bold style={{ color: P.text, marginLeft: 8 }}>View {item.file_url.split(',').length > 1 ? `Doc ${idx + 1}` : 'Document'}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            <View style={[styles.actionRow, { marginTop: 15, width: '100%' }]}>
              {checkPerm('todo', 'edit') && (
                <TouchableOpacity style={styles.miniAction} onPress={() => {
                  setEditingTodoId(item.id);
                  setTodoFormData({
                    title: item.title, description: item.description,
                    assigned_to: item.assigned_to ? item.assigned_to.split(',') : [],
                    status: item.status, start_date: item.start_date, end_date: item.end_date
                  });

                  // Handle existing multiple files
                  if (item.file_url) {
                    const urls = item.file_url.split(',');
                    const paths = item.file_path ? item.file_path.split(',') : [];
                    const existingFiles = urls.map((url, index) => {
                      // Fix broken URLs from backend (if second part is missing domain)
                      let fullUrl = url.trim();
                      if (!fullUrl.startsWith('http')) {
                        fullUrl = `https://buildncraft.in/admin/${fullUrl}`;
                      }
                      return {
                        uri: fullUrl,
                        path: paths[index] || fullUrl.split('admin/').pop(), // Store relative path
                        name: (paths[index] || fullUrl).split('/').pop(),
                        type: fullUrl.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
                        isExisting: true
                      };
                    });
                    setPickedFiles(existingFiles);
                  } else {
                    setPickedFiles([]);
                  }
                  setIsTodoFormModalVisible(true);
                }}>
                  <Icon name="pen" size={12} color={P.info} />
                </TouchableOpacity>
              )}
              {checkPerm('todo', 'delete') && (
                <TouchableOpacity style={[styles.miniAction, { marginLeft: 10 }]} onPress={() => handleDeleteTodo(item.id)}>
                  <Icon name="trash-alt" size={12} color={P.accent} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      />
    </View>
  );

  const renderPaymentSchedule = () => (
    <View style={{ flex: 1 }}>
      <View style={{ marginBottom: 20 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
          <AnalyticCard
            label="Total Budget"
            count={`₹${(projectBudget / 100000).toFixed(2)}L`}
            icon="wallet" color={P.primary} bg={P.primary + '15'}
          />
          <AnalyticCard
            label="Paid"
            count={`₹${(schedules.reduce((acc, s) => acc + s.paid_amount, 0) / 100000).toFixed(2)}L`}
            icon="check-circle" color={P.success} bg={P.success + '15'}
          />
          <AnalyticCard
            label="Balance"
            count={`₹${((projectBudget - schedules.reduce((acc, s) => acc + s.paid_amount, 0)) / 100000).toFixed(2)}L`}
            icon="clock" color={P.warning} bg={P.warning + '15'}
          />
        </ScrollView>
      </View>

      <View style={styles.toolbar}>
        <View>
          <Text headline bold style={{ color: P.text }}>Payment Schedule</Text>
          <Text caption2 style={{ color: P.subText }}>{schedules.length} Milestones</Text>
        </View>
        {checkPerm('payments', 'add') && (
          <TouchableOpacity style={styles.addButton} onPress={() => {
            setEditingScheduleId(null);
            setScheduleFormData({
              payment_stage: '', work_stages: '',
              start_date: moment().format('YYYY-MM-DD'), end_date: moment().format('YYYY-MM-DD'),
              pay_date: moment().format('YYYY-MM-DD'), percentage: ''
            });
            setIsScheduleModalVisible(true);
          }}>
            <Icon name="plus" size={12} color="#FFF" />
            <Text caption2 bold style={{ color: '#FFF', marginLeft: 6 }}>Milestone</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={schedules}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text body1 bold style={{ color: P.text }}>{item.payment_stage}</Text>
                <Text caption2 style={{ color: P.subText, marginTop: 2 }}>{item.work_stages}</Text>
              </View>
              <View style={[styles.badge, {
                backgroundColor: item.status === 'paid' ? P.success : item.status === 'partial' ? P.info : P.warning,
                alignSelf: 'flex-start'
              }]}>
                <Text overline bold style={{ color: '#FFF' }}>{item.status?.toUpperCase()}</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, backgroundColor: P.bg + '50', padding: 10, borderRadius: 8 }}>
              <View style={{ alignItems: 'center' }}>
                <Text overline style={{ color: P.subText }}>Percentage</Text>
                <Text body2 bold style={{ color: P.primary }}>{item.percentage}%</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text overline style={{ color: P.subText }}>Amount</Text>
                <Text body2 bold style={{ color: P.text }}>₹{(item.calculated_amount / 100000).toFixed(2)}L</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text overline style={{ color: P.subText }}>Paid</Text>
                <Text body2 bold style={{ color: P.success }}>₹{(item.paid_amount / 100000).toFixed(2)}L</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text overline style={{ color: P.subText }}>Balance</Text>
                <Text body2 bold style={{ color: P.danger }}>₹{(item.balance / 100000).toFixed(2)}L</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
              <Icon name="calendar-alt" size={12} color={P.subText} />
              <Text caption2 style={{ color: P.subText, marginLeft: 6 }}>
                {moment(item.start_date).format('DD MMM')} - {moment(item.end_date).format('DD MMM')}
              </Text>
            </View>

            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTopWidth: 1,
              borderTopColor: P.border + '30',
              paddingTop: 12
            }}>
              <View style={{ flexDirection: 'row' }}>
                {checkPerm('payments', 'edit') && (
                  <TouchableOpacity style={styles.miniAction} onPress={() => {
                    setEditingScheduleId(item.id);
                    setScheduleFormData({
                      payment_stage: item.payment_stage,
                      work_stages: item.work_stages,
                      start_date: item.start_date,
                      end_date: item.end_date,
                      pay_date: item.pay_date,
                      percentage: item.percentage.toString()
                    });
                    setIsScheduleModalVisible(true);
                  }}>
                    <Icon name="pen" size={12} color={P.info} />
                  </TouchableOpacity>
                )}
                {checkPerm('payments', 'delete') && (
                  <TouchableOpacity style={[styles.miniAction, { marginLeft: 10 }]} onPress={() => handleDeleteSchedule(item.id)}>
                    <Icon name="trash-alt" size={12} color={P.accent} />
                  </TouchableOpacity>
                )}
              </View>

              <View style={{ flexDirection: 'row' }}>
                {checkPerm('payments', 'add') && (
                  <TouchableOpacity
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: P.success,
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 6
                    }}
                    onPress={() => {
                      setSelectedSchedule(item);
                      setPaymentFormData({ ...paymentFormData, amount: item.balance.toString(), payment_mode: '' });
                      setPickedFile(null);
                      setIsPaymentModalVisible(true);
                    }}
                  >
                    <Icon name="hand-holding-usd" size={10} color="#FFF" />
                    <Text caption2 bold style={{ color: '#FFF', marginLeft: 6 }}>PayNow</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: P.info + '15',
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 6,
                    marginLeft: 8,
                    borderWidth: 1,
                    borderColor: P.info + '30'
                  }}
                  onPress={() => {
                    setSelectedSchedule(item);
                    fetchPaymentHistory(item.id);
                    setIsHistoryModalVisible(true);
                  }}
                >
                  <Icon name="history" size={10} color={P.info} />
                  <Text caption2 bold style={{ color: P.info, marginLeft: 6 }}>History</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );

  const renderProdFiles = () => (
    <View style={{ flex: 1 }}>
      <View style={{ marginBottom: 20 }}>
        <TextInput
          style={[styles.modalInput, { height: 50, backgroundColor: P.card }]}
          placeholder="Search project files..."
          value={fileSearch}
          onChangeText={setFileSearch}
          iconRight={<Icon name="search" size={14} color={P.subText} />}
        />
      </View>

      <View style={[styles.toolbar, { marginBottom: 15 }]}>
        <View>
          <Text headline bold style={{ color: P.text }}>Production Files</Text>
          <Text caption2 style={{ color: P.subText }}>{prodFiles.length} Documents Available</Text>
        </View>
        {checkPerm('files', 'add') && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              setFileFormData({ title: '', description: '' });
              setPickedFile(null);
              setIsFileModalVisible(true);
            }}
          >
            <Icon name="plus" size={12} color="#FFF" />
            <Text caption2 bold style={{ color: '#FFF', marginLeft: 6 }}>Upload</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={prodFiles.filter(f => f.title?.toLowerCase().includes(fileSearch.toLowerCase()))}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={[styles.card, { marginBottom: 12 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[styles.cardIconWrap, { backgroundColor: P.primary + '10', width: 45, height: 45 }]}>
                <Icon name="file-pdf" size={20} color={P.primary} />
              </View>
              <View style={{ flex: 1, marginLeft: 15 }}>
                <Text body2 bold style={{ color: P.text }}>{item.title}</Text>
                <Text caption2 style={{ color: P.subText, marginTop: 2 }}>{item.uploaded_by_name || 'Admin'} • {moment(item.updated_at).format('DD MMM YYYY')}</Text>
              </View>
              <View style={{ flexDirection: 'row' }}>
                <TouchableOpacity
                  style={[styles.miniAction, { backgroundColor: P.info + '10', borderColor: P.info + '20' }]}
                  onPress={() => Linking.openURL(item.file_url)}
                >
                  <Icon name="eye" size={12} color={P.info} />
                </TouchableOpacity>
                {checkPerm('files', 'delete') && (
                  <TouchableOpacity
                    style={[styles.miniAction, { marginLeft: 10, backgroundColor: P.accent + '10', borderColor: P.accent + '20' }]}
                    onPress={() => handleDeleteProdFile(item.id)}
                  >
                    <Icon name="trash-alt" size={12} color={P.accent} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
            {item.description ? (
              <Text caption2 style={{ color: P.subText, marginTop: 10, fontStyle: 'italic' }}>
                Note: {item.description}
              </Text>
            ) : null}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="file-upload" size={40} color={P.border} />
            <Text body2 style={{ color: P.subText, marginTop: 10 }}>No documents uploaded yet</Text>
          </View>
        }
      />
    </View>
  );
  const renderAttendance = () => (
    <View style={{ flex: 1 }}>
      {/* Date Picker & Summary */}
      <View style={{ marginBottom: 20 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
          <TouchableOpacity
            style={[styles.modalInput, { flex: 1, marginRight: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
            onPress={() => { setDateTarget('attendance'); setDatePickerVisibility(true); }}
          >
            <Text body2 bold style={{ color: P.text }}>{moment(attendanceDate).format('DD MMMM, YYYY')}</Text>
            <Icon name="calendar-alt" size={14} color={P.primary} />
          </TouchableOpacity>
          {checkPerm('attendance', 'add') && (
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setIsAssignUserModalVisible(true)}
            >
              <Icon name="user-plus" size={12} color="#FFF" />
              <Text caption2 bold style={{ color: '#FFF', marginLeft: 6 }}>Add User</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={{ marginBottom: 15 }}>
          <TextInput
            style={[styles.modalInput, { height: 50, backgroundColor: P.card }]}
            placeholder="Search staff by name..."
            value={attendanceSearch}
            onChangeText={setAttendanceSearch}
            iconRight={<Icon name="search" size={14} color={P.subText} />}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
          <AnalyticCard
            label="Present"
            count={attendanceSummary.present}
            icon="user-check" color={P.success} bg={P.success + '15'}
          />
          <AnalyticCard
            label="Absent"
            count={attendanceSummary.absent}
            icon="user-times" color={P.danger} bg={P.danger + '15'}
          />
          <AnalyticCard
            label="Leave"
            count={attendanceSummary.leave}
            icon="user-clock" color={P.warning} bg={P.warning + '15'}
          />
          <AnalyticCard
            label="Total Staff"
            count={attendanceUsers.length}
            icon="users" color={P.primary} bg={P.primary + '15'}
          />
        </ScrollView>
      </View>

      <FlatList
        data={attendanceUsers.filter(u => u?.party_name?.toLowerCase().includes(attendanceSearch.toLowerCase()))}
        keyExtractor={(item) => item?.id?.toString()}
        renderItem={({ item }) => (
          <View style={[styles.card, { marginBottom: 12 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[styles.cardIconWrap, { backgroundColor: P.bg, width: 45, height: 45, borderRadius: 25 }]}>
                <Text bold style={{ color: P.primary }}>{item?.party_name?.charAt(0)}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 15 }}>
                <Text body2 bold style={{ color: P.text }}>{item?.party_name}</Text>
                <Text caption2 style={{ color: P.subText }}>{item?.party_type_name || 'Staff'}</Text>
              </View>
              <View style={{ flexDirection: 'row', backgroundColor: P.bg, padding: 4, borderRadius: 8 }}>
                {[
                  { key: 'present', label: 'P', color: P.success },
                  { key: 'absent', label: 'A', color: P.danger },
                  { key: 'leave', label: 'L', color: P.warning }
                ].map(status => (
                  <TouchableOpacity
                    key={status.key}
                    disabled={markingAttendance || !checkPerm('attendance', 'edit')}
                    onPress={() => handleMarkAttendance(item.id, status.key)}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 6,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: item.attendance?.status === status.key ? status.color : 'transparent',
                      marginLeft: status.key === 'present' ? 0 : 4
                    }}
                  >
                    <Text
                      caption2
                      bold
                      style={{ color: item.attendance?.status === status.key ? '#FFF' : P.subText }}
                    >
                      {status.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="users-slash" size={40} color={P.border} />
            <Text body2 style={{ color: P.subText, marginTop: 10 }}>No users assigned to this project</Text>
            {checkPerm('attendance', 'add') && (
              <Button
                style={{ marginTop: 20 }}
                onPress={() => setIsAssignUserModalVisible(true)}
              >Assign Staff</Button>
            )}
          </View>
        }
      />
    </View>
  );

  const renderAssignUserModal = () => {
    return (
      <Modal visible={isAssignUserModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { height: '80%' }]}>
            <View style={styles.modalHeader}>
              <Text headline bold style={{ color: P.text }}>Assign Staff to Project</Text>
              <TouchableOpacity onPress={() => {
                setIsAssignUserModalVisible(false);
                setSelectedPartiesToAssign([]);
              }}>
                <Icon name="times" size={18} color={P.subText} />
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }}>
              <FlatList
                data={availableParties}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.listItem, {
                      backgroundColor: selectedPartiesToAssign.includes(item.id) ? P.primary + '10' : 'transparent',
                      borderColor: selectedPartiesToAssign.includes(item.id) ? P.primary : P.border
                    }]}
                    onPress={() => {
                      if (selectedPartiesToAssign.includes(item.id)) {
                        setSelectedPartiesToAssign(selectedPartiesToAssign.filter(id => id !== item.id));
                      } else {
                        setSelectedPartiesToAssign([...selectedPartiesToAssign, item.id]);
                      }
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text body2 bold style={{ color: P.text }}>{item.party_name}</Text>
                      <Text caption2 style={{ color: P.subText }}>{item.type_name}</Text>
                    </View>
                    <Icon
                      name={selectedPartiesToAssign.includes(item.id) ? "check-circle" : "circle"}
                      size={20}
                      color={selectedPartiesToAssign.includes(item.id) ? P.primary : P.border}
                    />
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <View style={{ alignItems: 'center', marginTop: 50 }}>
                    <Text body2 style={{ color: P.subText }}>All available staff already assigned</Text>
                  </View>
                }
              />
            </View>
            <View style={styles.modalFooter}>
              <Button
                full
                disabled={selectedPartiesToAssign.length === 0}
                onPress={() => {
                  handleAssignUsers(selectedPartiesToAssign);
                  setSelectedPartiesToAssign([]);
                }}
              >Assign {selectedPartiesToAssign.length} Users</Button>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const renderTransactions = () => (
    <View style={{ flex: 1 }}>
      {/* Summary Section */}
      <View style={{ marginBottom: 20 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
          <AnalyticCard
            label="Balance"
            count={`₹${(transSummary?.balance || 0).toLocaleString()}`}
            icon="wallet"
            color={P.primary}
            bg={P.primary + '15'}
          />
          <AnalyticCard
            label="Income"
            count={`₹${(transSummary?.total_in || 0).toLocaleString()}`}
            icon="arrow-down"
            color={P.success}
            bg={P.success + '15'}
          />
          <AnalyticCard
            label="Expenses"
            count={`₹${(transSummary?.total_out || 0).toLocaleString()}`}
            icon="arrow-up"
            color={P.accent}
            bg={P.accent + '15'}
          />
          <AnalyticCard
            label="Debit Notes"
            count={`₹${(transSummary?.total_debit || 0).toLocaleString()}`}
            icon="file-invoice-dollar"
            color={P.info}
            bg={P.info + '15'}
          />
        </ScrollView>
      </View>

      <View style={styles.toolbar}>
        <View>
          <Text headline bold style={{ color: P.text }}>History</Text>
          <Text caption2 style={{ color: P.subText }}>{transSummary?.total_transactions || 0} Records</Text>
        </View>
        {checkPerm('transactions', 'add') && (
          <TouchableOpacity style={styles.addButton} onPress={() => setIsTransTypeModalVisible(true)}>
            <Icon name="plus" size={12} color="#FFF" />
            <Text caption2 bold style={{ color: '#FFF', marginLeft: 6 }}>Add</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Search Bar */}
      <View style={{ marginBottom: 15 }}>
        <TextInput
          style={[styles.modalInput, { height: 50, }]}
          placeholder="Search by party, type, or method..."
          value={transactionSearch}
          onChangeText={setTransactionSearch}
          iconRight={<Icon name="search" size={14} color={P.subText} />}
        />
      </View>

      {loading && !refreshing ? (
        <ActivityIndicator color={P.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={transactions.filter(t => {
            const query = transactionSearch.toLowerCase();
            return (
              (t.party_name?.toLowerCase().includes(query)) ||
              (t.type?.toLowerCase().includes(query)) ||
              (t.method?.toLowerCase().includes(query)) ||
              (t.amount?.toString().includes(query))
            );
          })}
          keyExtractor={(item, index) => `${item.type}-${item.transaction_id}-${index}`}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchTransactions(); }} />}
          renderItem={({ item }) => {
            const isIncome = item.type === 'Payment In' || item.type === 'Payment Receipt';
            const isDebit = item.type === 'Debit Note';
            const isTransfer = item.type === 'Party Payment';

            return (
              <View style={styles.listItem}>
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                  <View style={[styles.fileIcon, { backgroundColor: isIncome ? P.success + '10' : P.accent + '10' }]}>
                    <Icon
                      name={isIncome ? 'long-arrow-alt-down' : isDebit ? 'file-invoice' : isTransfer ? 'exchange-alt' : 'long-arrow-alt-up'}
                      size={14}
                      color={isIncome ? P.success : P.accent}
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text caption1 bold style={{ color: P.text }} numberOfLines={1}>{item.party_name || 'General'}</Text>
                    {isTransfer && <Text overline style={{ color: P.subText }}>To: {item.party_to_name}</Text>}
                    <Text overline style={{ color: P.subText }}>{moment(item.payment_date).format('DD MMM, YYYY')} • {item.method}</Text>
                  </View>
                </View>

                <View style={{ width: 100, alignItems: 'flex-end', paddingRight: 10 }}>
                  <Text body2 bold style={{ color: isIncome ? P.success : P.accent }}>
                    {isIncome ? '+' : '-'}{`₹${item.amount.toLocaleString()}`}
                  </Text>
                  <Text overline style={{ color: P.subText }}>{item.type === 'Payment Receipt' ? 'Payment In' : item.type}</Text>
                </View>

                <View style={[styles.actionRow, { width: 60 }]}>
                  {checkPerm('transactions', 'edit') && (
                    <TouchableOpacity
                      style={styles.miniAction}
                      onPress={() => handleEditTransaction(item)}
                    >
                      <Icon name="pen" size={12} color={P.info} />
                    </TouchableOpacity>
                  )}
                  {checkPerm('transactions', 'delete') && (
                    <TouchableOpacity
                      style={[styles.miniAction, { marginLeft: 8 }]}
                      onPress={() => handleDeleteTransaction(item.transaction_id, item.type)}
                    >
                      <Icon name="trash-alt" size={12} color={P.accent} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Icon name="receipt" size={40} color={P.border} />
              <Text body2 style={{ color: P.subText, marginTop: 10 }}>No transactions found for this project.</Text>
            </View>
          }
        />
      )}
    </View>
  );

  const AnalyticCard = ({ label, count, color, bg, icon }) => (
    <View style={styles.anaCard}>
      <View style={[styles.cardIconWrap, { backgroundColor: bg }]}>
        <Icon name={icon} size={14} color={color} />
      </View>
      <View style={{ marginLeft: 10, flex: 1 }}>
        <Text subhead bold style={{ color: P.text }} numberOfLines={1}>{count}</Text>
        <Text overline bold style={{ color: P.subText }}>{label.toUpperCase()}</Text>
      </View>
    </View>
  );

  // Add Modal Component
  const renderScheduleFormModal = () => (
    <Modal visible={isScheduleModalVisible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { height: '85%' }]}>
          <View style={styles.modalHeader}>
            <Text headline bold style={{ color: P.text }}>{editingScheduleId ? 'Edit Milestone' : 'New Milestone'}</Text>
            <TouchableOpacity onPress={() => setIsScheduleModalVisible(false)}>
              <Icon name="times" size={18} color={P.subText} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
            <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>Payment Stage Name</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Initial Deposit, Foundation, etc."
              value={scheduleFormData.payment_stage}
              onChangeText={t => setScheduleFormData({ ...scheduleFormData, payment_stage: t })}
            />

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Work Stages Included</Text>
            <TextInput
              multiline
              style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Describe work stages for this payment"
              value={scheduleFormData.work_stages}
              onChangeText={t => setScheduleFormData({ ...scheduleFormData, work_stages: t })}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ width: '48%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Percentage (%)</Text>
                <TextInput
                  keyboardType="numeric"
                  style={styles.modalInput}
                  placeholder="0"
                  value={scheduleFormData.percentage}
                  onChangeText={t => setScheduleFormData({ ...scheduleFormData, percentage: t })}
                />
              </View>
              <View style={{ width: '48%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Calculated Amount</Text>
                <View style={[styles.modalInput, { backgroundColor: P.bg, justifyContent: 'center' }]}>
                  <Text body2 color={P.primary} bold>
                    ₹{((projectBudget * (parseFloat(scheduleFormData.percentage) || 0)) / 100).toLocaleString()}
                  </Text>
                </View>
              </View>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ width: '48%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Start Date</Text>
                <TouchableOpacity
                  style={[styles.modalInput, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                  onPress={() => { setDateTarget('schedule_start'); setDatePickerVisibility(true); }}
                >
                  <Text body2 style={{ color: P.text }}>{scheduleFormData.start_date}</Text>
                  <Icon name="calendar-alt" size={14} color={P.subText} />
                </TouchableOpacity>
              </View>
              <View style={{ width: '48%' }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>End Date</Text>
                <TouchableOpacity
                  style={[styles.modalInput, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                  onPress={() => { setDateTarget('schedule_end'); setDatePickerVisibility(true); }}
                >
                  <Text body2 style={{ color: P.text }}>{scheduleFormData.end_date}</Text>
                  <Icon name="calendar-alt" size={14} color={P.subText} />
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
          <View style={styles.modalFooter}>
            <Button full onPress={handleAddSchedule} loading={loading}>Save Milestone</Button>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderPaymentRecordModal = () => (
    <Modal visible={isPaymentModalVisible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { height: '75%' }]}>
          <View style={styles.modalHeader}>
            <Text headline bold style={{ color: P.text }}>Record Payment</Text>
            <TouchableOpacity onPress={() => setIsPaymentModalVisible(false)}>
              <Icon name="times" size={18} color={P.subText} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>Amount (₹)</Text>
            <TextInput
              keyboardType="numeric"
              style={styles.modalInput}
              value={paymentFormData.amount}
              onChangeText={t => setPaymentFormData({ ...paymentFormData, amount: t })}
            />
            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Payment Mode</Text>
            <DropdownField
              value={paymentFormData.payment_mode || 'Select Option'}
              options={['Select Option', 'Cash', 'UPI', 'Card', 'Cheque', 'Bank Transfer', 'Other']}
              onSelect={m => setPaymentFormData({ ...paymentFormData, payment_mode: m === 'Select Option' ? '' : m })}
            />

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Payment Date</Text>
            <TouchableOpacity
              style={[styles.modalInput, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
              onPress={() => { setDateTarget('record_payment'); setDatePickerVisibility(true); }}
            >
              <Text body2 style={{ color: P.text }}>{paymentFormData.payment_date}</Text>
              <Icon name="calendar-alt" size={14} color={P.subText} />
            </TouchableOpacity>

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Notes</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Optional notes"
              value={paymentFormData.description}
              onChangeText={t => setPaymentFormData({ ...paymentFormData, description: t })}
            />

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Payment Proof (Receipt/Screenshot)</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
              <TouchableOpacity
                style={[styles.chooseFileBtn, { flex: 1, flexDirection: 'row', justifyContent: 'center', backgroundColor: P.primary + '10', borderColor: P.primary }]}
                onPress={() => launchImagePicker('camera', 'todo')}
              >
                <Icon name="camera" size={14} color={P.primary} />
                <Text caption1 bold style={{ color: P.primary, marginLeft: 8 }}>Camera</Text>
              </TouchableOpacity>
              <View style={{ width: 10 }} />
              <TouchableOpacity
                style={[styles.chooseFileBtn, { flex: 1, flexDirection: 'row', justifyContent: 'center', backgroundColor: P.info + '10', borderColor: P.info }]}
                onPress={pickDocument}
              >
                <Icon name="file-upload" size={14} color={P.info} />
                <Text caption1 bold style={{ color: P.info, marginLeft: 8 }}>Files</Text>
              </TouchableOpacity>
            </View>

            {pickedFiles.length > 0 && (
              <View style={{ marginTop: 10 }}>
                {pickedFiles.map((file, idx) => (
                  <View key={idx} style={[styles.fileUploadContainer, { paddingHorizontal: 15, paddingVertical: 10, marginBottom: 8 }]}>
                    <Icon name={file.type?.includes('image') ? 'image' : 'file-alt'} size={16} color={P.primary} />
                    <Text caption2 style={{ marginLeft: 10, color: P.text, flex: 1 }} numberOfLines={1}>
                      {file.name}
                    </Text>
                    <TouchableOpacity onPress={() => setPickedFiles(prev => prev.filter((_, i) => i !== idx))}>
                      <Icon name="times-circle" size={16} color={P.accent} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>
          <View style={styles.modalFooter}>
            <Button full onPress={handleRecordPayment} loading={loading}>Record Payment</Button>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderPaymentHistoryModal = () => (
    <Modal visible={isHistoryModalVisible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { height: '70%' }]}>
          <View style={styles.modalHeader}>
            <Text headline bold style={{ color: P.text }}>Payment History</Text>
            <TouchableOpacity onPress={() => setIsHistoryModalVisible(false)}>
              <Icon name="times" size={18} color={P.subText} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={paymentHistory}
            keyExtractor={item => item.id.toString()}
            ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 30, color: P.subText }}>No payments recorded yet</Text>}
            renderItem={({ item }) => (
              <View style={[styles.card, { marginBottom: 10, borderLeftWidth: 3, borderLeftColor: P.success }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text body2 bold style={{ color: P.text }}>₹{parseFloat(item.amount).toLocaleString()}</Text>
                  <Text overline style={{ color: P.subText }}>{moment(item.payment_date).format('DD MMM YYYY')}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                  <Text caption2 style={{ color: P.subText }}>Mode: {item.payment_mode}</Text>
                  {item.payment_proof ? (
                    <TouchableOpacity
                      style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: P.primary + '10', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 }}
                      onPress={() => {
                        const fileUrl = `https://buildncraft.in/api/uploads/payment_proofs/${item.payment_proof}`;
                        Linking.openURL(fileUrl).catch(err => Alert.alert('Error', 'Could not open document'));
                      }}
                    >
                      <Icon name="file-alt" size={10} color={P.primary} />
                      <Text overline bold style={{ color: P.primary, marginLeft: 5 }}>View Document</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
                {item.description ? <Text caption2 style={{ color: P.subText, marginTop: 2 }}>Note: {item.description}</Text> : null}
              </View>
            )}
          />
        </View>
      </View>
    </Modal>
  );

  const renderFileFormModal = () => (
    <Modal visible={isFileModalVisible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { height: '65%' }]}>
          <View style={styles.modalHeader}>
            <Text headline bold style={{ color: P.text }}>Upload File</Text>
            <TouchableOpacity onPress={() => setIsFileModalVisible(false)}>
              <Icon name="times" size={18} color={P.subText} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>File Title</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Foundation Drawing, Site Map"
              value={fileFormData.title}
              onChangeText={t => setFileFormData({ ...fileFormData, title: t })}
            />

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Description (Optional)</Text>
            <TextInput
              multiline
              style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Enter file details..."
              value={fileFormData.description}
              onChangeText={t => setFileFormData({ ...fileFormData, description: t })}
            />

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Choose Document</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
              <TouchableOpacity
                style={[styles.chooseFileBtn, { flex: 1, flexDirection: 'row', justifyContent: 'center', backgroundColor: P.primary + '10', borderColor: P.primary }]}
                onPress={() => launchImagePicker('camera', 'todo')}
              >
                <Icon name="camera" size={14} color={P.primary} />
                <Text caption1 bold style={{ color: P.primary, marginLeft: 8 }}>Camera</Text>
              </TouchableOpacity>
              <View style={{ width: 10 }} />
              <TouchableOpacity
                style={[styles.chooseFileBtn, { flex: 1, flexDirection: 'row', justifyContent: 'center', backgroundColor: P.info + '10', borderColor: P.info }]}
                onPress={pickDocument}
              >
                <Icon name="file-upload" size={14} color={P.info} />
                <Text caption1 bold style={{ color: P.info, marginLeft: 8 }}>Files</Text>
              </TouchableOpacity>
            </View>

            {pickedFiles.length > 0 && (
              <View style={{ marginTop: 10 }}>
                {pickedFiles.map((file, idx) => (
                  <View key={idx} style={[styles.fileUploadContainer, { paddingHorizontal: 15, paddingVertical: 10, marginBottom: 8 }]}>
                    <Icon name={file.type?.includes('image') ? 'image' : 'file-alt'} size={16} color={P.primary} />
                    <Text caption2 style={{ marginLeft: 10, color: P.text, flex: 1 }} numberOfLines={1}>
                      {file.name}
                    </Text>
                    <TouchableOpacity onPress={() => setPickedFiles(prev => prev.filter((_, i) => i !== idx))}>
                      <Icon name="times-circle" size={16} color={P.accent} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>
          <View style={styles.modalFooter}>
            <Button full onPress={handleAddProdFile} loading={loading}>Upload Document</Button>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderAddModal = () => (
    <Modal visible={isAddModalVisible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text headline bold style={{ color: P.text }}>Add New {addModalType}</Text>
            <TouchableOpacity onPress={() => setIsAddModalVisible(false)}>
              <Icon name="times" size={18} color={P.subText} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={{ paddingVertical: 20 }}>
            <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>TITLE</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Ground Floor Layout"
              value={uploadFormData.title}
              onChangeText={(text) => setUploadFormData({ ...uploadFormData, title: text })}
            />

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>DESCRIPTION</Text>
            <TextInput
              style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
              multiline
              placeholder="Add notes about this file..."
              value={uploadFormData.description}
              onChangeText={(text) => setUploadFormData({ ...uploadFormData, description: text })}
            />

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15, marginTop: 15 }}>
              <TouchableOpacity
                style={[styles.primaryBtn, { flex: 1, flexDirection: 'row', height: 50, backgroundColor: P.primary + '10', borderColor: P.primary, borderWidth: 1 }]}
                onPress={() => launchImagePicker('camera', 'todo')}
              >
                <Icon name="camera" size={16} color={P.primary} />
                <Text body2 bold style={{ color: P.primary, marginLeft: 8 }}>Camera</Text>
              </TouchableOpacity>
              <View style={{ width: 10 }} />
              <TouchableOpacity
                style={[styles.primaryBtn, { flex: 1, flexDirection: 'row', height: 50, backgroundColor: P.info + '10', borderColor: P.info, borderWidth: 1 }]}
                onPress={pickDocument}
              >
                <Icon name="file-upload" size={16} color={P.info} />
                <Text body2 bold style={{ color: P.info, marginLeft: 8 }}>Files</Text>
              </TouchableOpacity>
            </View>

            {pickedFiles.length > 0 ? (
              <View style={{ marginTop: 10 }}>
                {pickedFiles.map((file, idx) => (
                  <View key={idx} style={[styles.uploadBox, { height: 70, borderStyle: 'solid', borderColor: P.success, marginBottom: 8 }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15 }}>
                      <Icon name={file.type?.includes('image') ? 'image' : 'file-check'} size={20} color={P.success} />
                      <Text caption1 bold style={{ color: P.success, marginLeft: 10, flex: 1 }} numberOfLines={1}>{file.name}</Text>
                      <TouchableOpacity onPress={() => setPickedFiles(prev => prev.filter((_, i) => i !== idx))}>
                        <Icon name="times-circle" size={18} color={P.accent} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
                <TouchableOpacity
                  style={{ alignItems: 'center', paddingVertical: 10 }}
                  onPress={() => launchImagePicker('camera', 'todo')}
                >
                  <Text overline style={{ color: P.primary }}>+ Add more from camera</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={[styles.uploadBox, { height: 80 }]}>
                <View style={{ alignItems: 'center' }}>
                  <Icon name="cloud-upload-alt" size={24} color={P.border} />
                  <Text caption1 style={{ color: P.subText, marginTop: 8 }}>No file attached yet</Text>
                </View>
              </View>
            )}
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => setIsAddModalVisible(false)}>
              <Text body2 style={{ color: P.text }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
              disabled={loading}
              onPress={handleUpload}
            >
              {loading ? <ActivityIndicator color="#FFF" size="small" /> : (
                <Text body2 bold style={{ color: '#FFF' }}>SUBMIT RELEASE</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderTransactionTypeModal = () => (
    <Modal visible={isTransTypeModalVisible} transparent animationType="fade">
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={() => setIsTransTypeModalVisible(false)}
      >
        <View style={[styles.modalContent, { height: 'auto', paddingBottom: 40 }]}>
          <View style={styles.modalHeader}>
            <Text headline bold style={{ color: P.text }}>Select Transaction Type</Text>
            <TouchableOpacity onPress={() => setIsTransTypeModalVisible(false)}>
              <Icon name="times" size={18} color={P.subText} />
            </TouchableOpacity>
          </View>

          <Text caption2 bold style={{ color: P.subText, marginVertical: 15 }}>PAYMENT</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {[
              { label: 'Payment In', color: P.success },
              { label: 'Payment Out', color: P.accent },
              { label: 'Debit Note', color: P.warning },
              { label: 'Party Payment', color: P.info }
            ].map((type, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.typeBtn, { backgroundColor: type.color }]}
                onPress={() => {
                  setIsTransTypeModalVisible(false);
                  setSelectedTransType(type.label);
                  setTransFormData({ ...transFormData, amount: '', party_id: '', party_to_id: '', notes: '', method: 'Cash' });
                  setIsTransFormModalVisible(true);
                }}
              >
                <Text caption1 bold style={{ color: '#FFF' }}>{type.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const renderTransactionFormModal = () => (
    <Modal visible={isTransFormModalVisible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { height: '85%' }]}>
          <View style={styles.modalHeader}>
            <Text headline bold style={{ color: P.text }}>{editingTransactionId ? `Edit ${selectedTransType}` : selectedTransType}</Text>
            <TouchableOpacity onPress={() => { setIsTransFormModalVisible(false); setEditingTransactionId(null); }}>
              <Icon name="times" size={18} color={P.subText} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 20 }}>
            {/* Party Selection */}
            <PartyDropdownField
              label="SELECT PARTY"
              selectedId={transFormData.party_id}
              options={parties}
              onSelect={(id) => setTransFormData({ ...transFormData, party_id: id })}
            />

            {selectedTransType === 'Party Payment' && (
              <PartyDropdownField
                label="TRANSFER TO PARTY"
                selectedId={transFormData.party_to_id}
                options={parties}
                onSelect={(id) => setTransFormData({ ...transFormData, party_to_id: id })}
              />
            )}

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>AMOUNT (₹)</Text>
            <TextInput
              style={styles.modalInput}
              keyboardType="numeric"
              placeholder="0.00"
              value={transFormData.amount}
              onChangeText={(text) => setTransFormData({ ...transFormData, amount: text })}
            />

            {selectedTransType !== 'Debit Note' && (
              <>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>PAYMENT METHOD</Text>
                <View style={{ flexDirection: 'row' }}>
                  {['Cash', 'Bank', 'Online'].map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.pillTab, transFormData.method === m && styles.pillTabActive, { marginRight: 10 }]}
                      onPress={() => setTransFormData({ ...transFormData, method: m })}
                    >
                      <Text caption1 style={{ color: transFormData.method === m ? '#FFF' : P.subText }}>{m}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>DATE</Text>
            <TouchableOpacity
              style={styles.modalInput}
              onPress={() => setDatePickerVisibility(true)}
            >
              <Text body2 style={{ color: transFormData.payment_date ? P.text : P.subText }}>
                {transFormData.payment_date || 'Select Date'}
              </Text>
            </TouchableOpacity>

            <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>NOTES</Text>
            <TextInput
              style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
              multiline
              placeholder="Add some notes..."
              value={transFormData.notes}
              onChangeText={(text) => setTransFormData({ ...transFormData, notes: text })}
            />
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => { setIsTransFormModalVisible(false); setEditingTransactionId(null); }}>
              <Text body2 bold style={{ color: P.subText }}>CANCEL</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
              onPress={handleAddTransaction}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#FFF" /> : (
                <Text body2 bold style={{ color: '#FFF' }}>{editingTransactionId ? 'UPDATE TRANSACTION' : 'SAVE TRANSACTION'}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={[BaseStyle.safeAreaView, { backgroundColor: P.bg }]} edges={['right', 'top', 'left']}>
      {/* Modern Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <Icon name="arrow-left" size={18} color={P.text} />
        </TouchableOpacity>

        <Text title3 bold style={{ color: P.text, flex: 1, textAlign: 'center' }}>{projectData?.name || 'Loading...'}</Text>
        {checkPerm('projects', 'edit') && (
          <TouchableOpacity style={styles.iconBtn} onPress={() => setIsProjectOptionsVisible(true)}>
            <Icon name="ellipsis-h" size={18} color={P.text} />
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15 }}>
          {tabs.map((tab, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.mainTab, selectedTab === tab && styles.mainTabActive]}
              onPress={() => setSelectedTab(tab)}
            >
              <Text
                body2
                style={{
                  color: selectedTab === tab ? P.primary : P.subText,
                  fontWeight: selectedTab === tab ? '700' : '500'
                }}
              >
                {tab}
              </Text>
              {selectedTab === tab && <View style={styles.activeIndicator} />}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={{ flex: 1 }}>
        {selectedTab === 'Overview' && (
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 50 }}>
            {renderOverview()}
          </ScrollView>
        )}

        {selectedTab === 'Designs' && (
          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}>
            {renderDesigns()}
          </View>
        )}

        {selectedTab === 'Files' && (
          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}>
            {renderProdFiles()}
          </View>
        )}

        {selectedTab === 'Transaction' && (
          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}>
            {renderTransactions()}
          </View>
        )}

        {selectedTab === 'Party' && (
          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}>
            {renderParties()}
          </View>
        )}

        {selectedTab === 'Tasks' && (
          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}>
            {renderTasks()}
          </View>
        )}

        {selectedTab === 'To-do' && (
          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}>
            {renderTodos()}
          </View>
        )}

        {selectedTab === 'Payment Schedule' && (
          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}>
            {renderPaymentSchedule()}
          </View>
        )}

        {selectedTab === 'Attendance' && (
          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}>
            {renderAttendance()}
          </View>
        )}

        {selectedTab === 'Material' && (
          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}>
            <ProjectMaterials projectId={project.id} />
          </View>
        )}

        {selectedTab !== 'Overview' && selectedTab !== 'Designs' && selectedTab !== 'Files' && selectedTab !== 'Transaction' && selectedTab !== 'Party' && selectedTab !== 'Tasks' && selectedTab !== 'To-do' && selectedTab !== 'Payment Schedule' && selectedTab !== 'Attendance' && selectedTab !== 'Material' && (
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 50 }}>
            <View style={styles.emptyState}>
              <Icon name="folder-open" size={40} color={P.border} />
              <Text body1 style={{ color: P.subText, marginTop: 10 }}>Coming Soon</Text>
              {/* <TouchableOpacity style={[styles.primaryBtn, { marginTop: 20, width: 'auto', paddingHorizontal: 20 }]} onPress={() => openAddModal(selectedTab)}>
                <Text body2 bold style={{ color: '#FFF' }}>+ Add {selectedTab}</Text>
              </TouchableOpacity> */}
            </View>
          </ScrollView>
        )}
      </View>

      {renderAddModal()}
      {renderTransactionTypeModal()}
      {renderTransactionFormModal()}
      {renderScheduleFormModal()}
      {renderPaymentRecordModal()}
      {renderPaymentHistoryModal()}
      {renderFileFormModal()}
      {renderAssignUserModal()}
      {renderEditProjectModal()}
      {renderProjectOptionsModal()}

      {/* Task Modal */}
      <Modal visible={isTaskFormModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { height: '90%' }]}>
            <View style={styles.modalHeader}>
              <Text headline bold style={{ color: P.text }}>{editingTaskId ? 'Edit Task' : 'Add New Task'}</Text>
              <TouchableOpacity onPress={() => setIsTaskFormModalVisible(false)}>
                <Icon name="times" size={18} color={P.subText} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
              <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>Title</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter task title"
                value={taskFormData.title}
                onChangeText={t => setTaskFormData({ ...taskFormData, title: t })}
              />

              <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Description</Text>
              <TextInput
                multiline
                style={[styles.modalInput, { height: 100, textAlignVertical: 'top' }]}
                placeholder="Enter task description"
                value={taskFormData.description}
                onChangeText={d => setTaskFormData({ ...taskFormData, description: d })}
              />

              <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Assign To</Text>
              <MultiSelectDropdownField
                options={parties}
                placeholder={`${taskFormData.assigned_to.length} selected`}
                selectedIds={taskFormData.assigned_to}
                onSelect={ids => setTaskFormData({ ...taskFormData, assigned_to: ids })}
              />

              <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Status</Text>
              <DropdownField
                value={taskFormData.status?.replace('_', ' ').charAt(0).toUpperCase() + taskFormData.status?.replace('_', ' ').slice(1)}
                options={['Not Started', 'In Progress', 'Delayed', 'Completed']}
                onSelect={s => setTaskFormData({ ...taskFormData, status: s.toLowerCase().replace(' ', '_') })}
              />

              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{ width: '48%' }}>
                  <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Start Date</Text>
                  <TouchableOpacity
                    style={[styles.modalInput, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                    onPress={() => { setDateTarget('task_start'); setDatePickerVisibility(true); }}
                  >
                    <Text body2 style={{ color: P.text }}>{taskFormData.start_date || 'dd/mm/yyyy'}</Text>
                    <Icon name="calendar-alt" size={14} color={P.subText} />
                  </TouchableOpacity>
                </View>
                <View style={{ width: '48%' }}>
                  <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>End Date</Text>
                  <TouchableOpacity
                    style={[styles.modalInput, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                    onPress={() => { setDateTarget('task_end'); setDatePickerVisibility(true); }}
                  >
                    <Text body2 style={{ color: P.text }}>{taskFormData.end_date || 'dd/mm/yyyy'}</Text>
                    <Icon name="calendar-alt" size={14} color={P.subText} />
                  </TouchableOpacity>
                </View>
              </View>

              <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Progress (%)</Text>
              <TextInput
                keyboardType="numeric"
                style={styles.modalInput}
                placeholder="0"
                value={taskFormData.progress.toString()}
                onChangeText={p => setTaskFormData({ ...taskFormData, progress: parseInt(p) || 0 })}
              />

              <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Upload Photo / Files</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                <TouchableOpacity
                  style={[styles.chooseFileBtn, { flex: 1, flexDirection: 'row', justifyContent: 'center', backgroundColor: P.primary + '10', borderColor: P.primary }]}
                  onPress={() => launchImagePicker('camera', 'task')}
                >
                  <Icon name="camera" size={14} color={P.primary} />
                  <Text caption1 bold style={{ color: P.primary, marginLeft: 8 }}>Camera</Text>
                </TouchableOpacity>
                <View style={{ width: 10 }} />
                <TouchableOpacity
                  style={[styles.chooseFileBtn, { flex: 1, flexDirection: 'row', justifyContent: 'center', backgroundColor: P.info + '10', borderColor: P.info }]}
                  onPress={pickTaskFiles}
                >
                  <Icon name="file-upload" size={14} color={P.info} />
                  <Text caption1 bold style={{ color: P.info, marginLeft: 8 }}>Files</Text>
                </TouchableOpacity>
              </View>


              {pickedTaskFiles.length > 0 && (
                <View style={{ marginTop: 10 }}>
                  {pickedTaskFiles.map((file, idx) => (
                    <View key={idx} style={[styles.fileUploadContainer, { paddingHorizontal: 15, paddingVertical: 10, marginBottom: 8 }]}>
                      <Icon name={file.type?.includes('image') ? 'image' : 'file-alt'} size={16} color={P.primary} />
                      <Text caption2 style={{ marginLeft: 10, color: P.text, flex: 1 }} numberOfLines={1}>
                        {file.name}
                      </Text>
                      <TouchableOpacity onPress={() => setPickedTaskFiles(prev => prev.filter((_, i) => i !== idx))}>
                        <Icon name="times-circle" size={16} color={P.accent} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
            <View style={[styles.modalFooter, { justifyContent: 'flex-end', borderTopWidth: 0 }]}>
              <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: '#A93226', borderRadius: 4, paddingVertical: 10 }]} onPress={handleAddTask}>
                <Text body2 bold style={{ color: '#FFF' }}>Save Task</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Todo Modal */}
      <Modal visible={isTodoFormModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { height: '90%' }]}>
            <View style={styles.modalHeader}>
              <Text headline bold style={{ color: P.text }}>{editingTodoId ? 'Edit Todo' : 'Add New Todo'}</Text>
              <TouchableOpacity onPress={() => setIsTodoFormModalVisible(false)}>
                <Icon name="times" size={18} color={P.subText} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
              <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>Title</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter todo title"
                value={todoFormData.title}
                onChangeText={t => setTodoFormData({ ...todoFormData, title: t })}
              />

              <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Description</Text>
              <TextInput
                multiline
                style={[styles.modalInput, { height: 100, textAlignVertical: 'top' }]}
                placeholder="Enter todo description"
                value={todoFormData.description}
                onChangeText={d => setTodoFormData({ ...todoFormData, description: d })}
              />

              <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Assign To</Text>
              <MultiSelectDropdownField
                options={parties}
                placeholder={`${todoFormData.assigned_to.length} selected`}
                selectedIds={todoFormData.assigned_to}
                onSelect={ids => setTodoFormData({ ...todoFormData, assigned_to: ids })}
              />

              <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Status</Text>
              <DropdownField
                value={todoFormData.status?.replace('_', ' ').charAt(0).toUpperCase() + todoFormData.status?.replace('_', ' ').slice(1)}
                options={['Not Started', 'In Progress', 'Delayed', 'Completed']}
                onSelect={s => setTodoFormData({ ...todoFormData, status: s.toLowerCase().replace(' ', '_') })}
              />

              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{ width: '48%' }}>
                  <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Start Date</Text>
                  <TouchableOpacity
                    style={[styles.modalInput, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                    onPress={() => { setDateTarget('todo_start'); setDatePickerVisibility(true); }}
                  >
                    <Text body2 style={{ color: P.text }}>{todoFormData.start_date || 'dd/mm/yyyy'}</Text>
                    <Icon name="calendar-alt" size={14} color={P.subText} />
                  </TouchableOpacity>
                </View>
                <View style={{ width: '48%' }}>
                  <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>End Date</Text>
                  <TouchableOpacity
                    style={[styles.modalInput, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                    onPress={() => { setDateTarget('todo_end'); setDatePickerVisibility(true); }}
                  >
                    <Text body2 style={{ color: P.text }}>{todoFormData.end_date || 'dd/mm/yyyy'}</Text>
                    <Icon name="calendar-alt" size={14} color={P.subText} />
                  </TouchableOpacity>
                </View>
              </View>

              <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>Upload Photo / File</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                <TouchableOpacity
                  style={[styles.chooseFileBtn, { flex: 1, flexDirection: 'row', justifyContent: 'center', backgroundColor: P.primary + '10', borderColor: P.primary }]}
                  onPress={() => launchImagePicker('camera', 'todo')}
                >
                  <Icon name="camera" size={14} color={P.primary} />
                  <Text caption1 bold style={{ color: P.primary, marginLeft: 8 }}>Camera</Text>
                </TouchableOpacity>
                <View style={{ width: 10 }} />
                <TouchableOpacity
                  style={[styles.chooseFileBtn, { flex: 1, flexDirection: 'row', justifyContent: 'center', backgroundColor: P.info + '10', borderColor: P.info }]}
                  onPress={pickDocument}
                >
                  <Icon name="file-upload" size={14} color={P.info} />
                  <Text caption1 bold style={{ color: P.info, marginLeft: 8 }}>Files</Text>
                </TouchableOpacity>
              </View>

              {pickedFiles.length > 0 && (
                <View style={{ marginTop: 10 }}>
                  {pickedFiles.map((file, idx) => (
                    <View key={idx} style={[styles.fileUploadContainer, { paddingHorizontal: 15, paddingVertical: 10, marginBottom: 8 }]}>
                      <Icon name={file.type?.includes('image') ? 'image' : 'file-alt'} size={16} color={P.primary} />
                      <Text caption2 style={{ marginLeft: 10, color: P.text, flex: 1 }} numberOfLines={1}>
                        {file.name}
                      </Text>
                      <TouchableOpacity onPress={() => setPickedFiles(prev => prev.filter((_, i) => i !== idx))}>
                        <Icon name="times-circle" size={16} color={P.accent} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
            <View style={[styles.modalFooter, { justifyContent: 'flex-end', borderTopWidth: 0 }]}>
              <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: '#A93226', borderRadius: 4, paddingVertical: 10 }]} onPress={handleAddTodo}>
                <Text body2 bold style={{ color: '#FFF' }}>Save Todo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom JS-only Date Picker to avoid RNCDatePicker native error */}
      <Modal visible={isDatePickerVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setDatePickerVisibility(false)}
        >
          <View style={[styles.modalContent, { height: 'auto', paddingBottom: 20 }]}>
            <View style={styles.modalHeader}>
              <Text headline bold style={{ color: P.text }}>Select Date</Text>
              <TouchableOpacity onPress={() => setDatePickerVisibility(false)}>
                <Icon name="times" size={18} color={P.subText} />
              </TouchableOpacity>
            </View>
            <Calendar
              onDayPress={handleConfirmDate}
              markedDates={{
                [transFormData.payment_date]: { selected: true, selectedColor: P.primary }
              }}
              theme={{
                selectedDayBackgroundColor: P.primary,
                todayTextColor: P.accent,
                arrowColor: P.primary,
                textDayFontWeight: '500',
                textMonthFontWeight: 'bold',
                textDayHeaderFontWeight: 'bold',
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

// --- Dropdown Components ---
const DropdownField = ({ label, value, options, onSelect, placeholder = 'Select...' }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <View style={{ marginBottom: 15 }}>
      <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>{label}</Text>
      <TouchableOpacity
        style={styles.dropdownTrigger}
        onPress={() => setIsOpen(!isOpen)}
      >
        <Text body2 style={{ color: value ? P.text : P.subText }}>{value || placeholder}</Text>
        <Icon name={isOpen ? "chevron-up" : "chevron-down"} size={10} color={P.subText} />
      </TouchableOpacity>
      {isOpen && (
        <View style={[styles.dropdownList, { maxHeight: 250 }]}>
          <ScrollView nestedScrollEnabled={true}>
            {options.map((opt, i) => (
              <TouchableOpacity
                key={i}
                style={styles.dropdownItem}
                onPress={() => { onSelect(opt); setIsOpen(false); }}
              >
                <Text caption1 style={{ color: P.text }}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const MultiSelectDropdownField = ({ label, selectedIds = [], options, onSelect, placeholder = 'Select...' }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleSelect = (id) => {
    const newSelection = selectedIds.includes(id.toString()) || selectedIds.includes(parseInt(id))
      ? selectedIds.filter(i => i.toString() !== id.toString() && parseInt(i) !== parseInt(id))
      : [...selectedIds, id.toString()];
    onSelect(newSelection);
  };

  const selectedNames = options
    .filter(p => selectedIds.includes(p.id.toString()) || selectedIds.includes(parseInt(p.id)))
    .map(p => p.party_name)
    .join(', ');

  return (
    <View style={{ marginBottom: 15 }}>
      <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>{label}</Text>
      <TouchableOpacity
        style={styles.dropdownTrigger}
        onPress={() => setIsOpen(!isOpen)}
      >
        <Text body2 style={{ color: selectedNames ? P.text : P.subText }} numberOfLines={1}>
          {selectedNames || placeholder}
        </Text>
        <Icon name={isOpen ? "chevron-up" : "chevron-down"} size={10} color={P.subText} />
      </TouchableOpacity>
      {isOpen && (
        <View style={[styles.dropdownList, { maxHeight: 250 }]}>
          <ScrollView nestedScrollEnabled={true}>
            {options.map((p, i) => {
              const isSelected = selectedIds.includes(p.id.toString()) || selectedIds.includes(parseInt(p.id));
              return (
                <TouchableOpacity
                  key={i}
                  style={[styles.dropdownItem, { flexDirection: 'row', alignItems: 'center', backgroundColor: isSelected ? P.primary + '05' : 'transparent' }]}
                  onPress={() => toggleSelect(p.id)}
                >
                  <Icon
                    name={isSelected ? "check-square" : "square"}
                    size={14}
                    color={isSelected ? P.primary : P.border}
                  />
                  <Text caption1 style={{ color: P.text, marginLeft: 10 }}>{p.display_name || p.party_name}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <TouchableOpacity
            style={{ padding: 10, alignItems: 'center', borderTopWidth: 1, borderTopColor: P.border }}
            onPress={() => setIsOpen(false)}
          >
            <Text caption1 bold style={{ color: P.primary }}>DONE</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const PartyDropdownField = ({ label, selectedId, options, onSelect, placeholder = 'Select Party...' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedParty = options.find(p => p.id === selectedId);

  return (
    <View style={{ marginBottom: 15 }}>
      <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>{label}</Text>
      <TouchableOpacity
        style={styles.dropdownTrigger}
        onPress={() => setIsOpen(!isOpen)}
      >
        <Text body2 style={{ color: selectedParty ? P.text : P.subText }}>
          {selectedParty ? selectedParty.party_name : placeholder}
        </Text>
        <Icon name={isOpen ? "chevron-up" : "chevron-down"} size={10} color={P.subText} />
      </TouchableOpacity>
      {isOpen && (
        <View style={[styles.dropdownList, { maxHeight: 250 }]}>
          <ScrollView nestedScrollEnabled={true}>
            {options.map((p, i) => (
              <TouchableOpacity
                key={i}
                style={styles.dropdownItem}
                onPress={() => { onSelect(p.id); setIsOpen(false); }}
              >
                <Text caption1 style={{ color: P.text }}>{p.display_name || p.party_name}</Text>
              </TouchableOpacity>
            ))}
            {options.length === 0 && (
              <View style={styles.dropdownItem}>
                <Text caption2 style={{ color: P.subText }}>No parties found</Text>
              </View>
            )}
          </ScrollView>
        </View>
      )}
    </View>
  );
};


const styles = StyleSheet.create({
  anaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 12,
    marginRight: 10,
    width: 150,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    borderWidth: 1,
    borderColor: P.border
  },
  cardIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: P.bg,
    borderBottomWidth: 1,
    borderBottomColor: P.border
  },
  iconBtn: {
    padding: 8,
  },
  tabContainer: {
    backgroundColor: P.bg,
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: P.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 1,
    elevation: 0,
    zIndex: 1
  },
  mainTab: {
    paddingVertical: 12,
    marginRight: 25,
    position: 'relative'
  },
  mainTabActive: {
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: P.primary,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  kpiCard: {
    width: '48%',
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1
  },
  sectionContainer: {
    backgroundColor: P.card,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: P.border
  },
  contentBlock: {
    backgroundColor: P.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: P.border,
    padding: 15,
    minHeight: 400
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: P.border
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  indexBadge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#F7F9F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EBF5FB',
    alignItems: 'center',
    justifyContent: 'center'
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F3F6',
    marginBottom: 15
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  statBox: {
    width: '33%',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: P.border,
    paddingBottom: 15
  },
  pillTab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'transparent',
    marginRight: 10,
    borderWidth: 1,
    borderColor: P.border
  },
  pillTabActive: {
    backgroundColor: P.primary,
    borderColor: P.primary
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: P.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingHorizontal: 10
  },
  fileIcon: {
    width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center'
  },
  actionRow: {
    flexDirection: 'row', alignItems: 'center', width: 80, justifyContent: 'flex-end'
  },
  miniAction: {
    width: 26, height: 26, borderRadius: 6, backgroundColor: '#F8FAFC',
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: P.border
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: P.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: P.border,
    borderStyle: 'dashed'
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end'
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    height: '80%'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: P.border,
    paddingBottom: 15
  },
  modalInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 50,
    width: '100%',
    color: P.text
  },
  uploadBox: {
    height: 120,
    borderWidth: 1,
    borderColor: P.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: P.border
  },
  primaryBtn: {
    backgroundColor: P.primary,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    marginLeft: 10,
    alignItems: 'center'
  },
  secondaryBtn: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center'
  },
  typeBtn: {
    width: '48%',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  partyPill: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: P.border,
    backgroundColor: '#FFF',
    marginRight: 10
  },
  dropdownTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 45
  },
  dropdownList: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    marginTop: 5,
    maxHeight: 200,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    zIndex: 1000
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F3F6'
  },
  fileUploadContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 4,
    backgroundColor: '#FFF'
  },
  chooseFileBtn: {
    backgroundColor: '#F8F9F9',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRightWidth: 1,
    borderRightColor: P.border
  },
  progressContainer: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F0F3F6',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    borderRadius: 4
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F3F6'
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4
  }
});

export default AdminProjectDetails;
