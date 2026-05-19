
import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Modal,
  Alert,
  Linking,
  FlatList,
  RefreshControl,
  PermissionsAndroid,
  Platform,
  Image
} from 'react-native';
import { Text, Icon, TextInput, Button } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import moment from 'moment';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import DocumentPicker, { types } from 'react-native-document-picker';

// Modern Color Palette
const P = {
  bg: '#F5F7FA',
  surface: '#FFFFFF',
  primary: '#2C3E50', // Navy
  accent: '#E74C3C', // Red
  text: '#2C3E50',
  subText: '#7F8C8D',
  border: '#E0E6ED',
  success: '#27AE60',
  warning: '#F39C12',
  info: '#3498DB',
  purple: '#8E44AD',
  teal: '#16A085',
  successBg: '#E9F7EF',
  warningBg: '#FEF9E7',
  infoBg: '#EBF5FB',
};

const AdminExpenses = () => {
  const navigation = useNavigation();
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

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedImages, setSelectedImages] = useState([]);
  const [saveLoading, setSaveLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    amount: '',
    expense_date: moment().format('YYYY-MM-DD'),
    payment_mode: 'Cash',
    paid_to: '',
    notes: '',
    user_id: '32' // Default as per API example
  });

  const API_URL = 'https://buildncraft.in/api/admin/expenses.php';

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      const result = await response.json();
      if (result.status) {
        setExpenses(result.expenses || []);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to fetch expenses');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchExpenses();
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'App needs camera permission to capture receipts.',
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
        fileName: asset.fileName || `expense_${Date.now()}_${Math.floor(Math.random() * 1000)}.jpg`,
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
        fileName: asset.fileName || `expense_${Date.now()}_${Math.floor(Math.random() * 1000)}.jpg`,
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



  const handleSaveExpense = async () => {
    if (!formData.title || !formData.amount) {
      Alert.alert('Error', 'Title and Amount are required');
      return;
    }

    setSaveLoading(true);

    const formDataPayload = new FormData();
    formDataPayload.append('title', formData.title);
    formDataPayload.append('category', formData.category);
    formDataPayload.append('amount', formData.amount);
    formDataPayload.append('expense_date', formData.expense_date);
    formDataPayload.append('payment_mode', formData.payment_mode);
    formDataPayload.append('paid_to', formData.paid_to);
    formDataPayload.append('notes', formData.notes);
    formDataPayload.append('user_id', formData.user_id);

    if (editingExpense) {
      formDataPayload.append('id', editingExpense.id);
    } else {
      formDataPayload.append('action', 'add');
    }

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
            name: file.fileName || `expense_${Date.now()}_${index}.jpg`,
          });
        }
      });
    }

    try {
      const isEditing = !!editingExpense;
      const response = await fetch(API_URL, {
        method: 'POST', // Use POST for multipart
        headers: {
          'Accept': 'application/json',
        },
        body: formDataPayload,
      });

      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', isEditing ? 'Expense updated' : 'Expense added');
        setModalVisible(false);
        resetForm();
        fetchExpenses();
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save expense');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteExpense = (id) => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this record?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(API_URL, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id }),
              });
              const result = await response.json();
              if (result.status) {
                fetchExpenses();
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', 'Delete failed');
            }
          }
        }
      ]
    );
  };

  const resetForm = () => {
    setFormData({
      title: '',
      category: '',
      amount: '',
      expense_date: moment().format('YYYY-MM-DD'),
      payment_mode: 'Cash',
      paid_to: '',
      notes: '',
      user_id: '32'
    });
    setEditingExpense(null);
    setSelectedImage(null);
    setSelectedImages([]);
  };

  const openEditModal = (item) => {
    setEditingExpense(item);
    setFormData({
      title: item.title,
      category: item.category,
      amount: item.amount.toString(),
      expense_date: item.expense_date,
      payment_mode: item.payment_mode,
      paid_to: item.paid_to,
      notes: item.notes,
      user_id: item.user_id
    });

    // Handle existing multiple files
    if (item.attachment_full_url) {
      const urls = item.attachment_full_url.split(',');
      const paths = item.attachment_path ? item.attachment_path.split(',') : [];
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

    setSelectedImage(null);
    setModalVisible(true);
  };

  const filteredExpenses = expenses.filter(item => {
    const query = searchQuery.toLowerCase();
    const inSearch = item.title?.toLowerCase().includes(query) ||
      item.paid_to?.toLowerCase().includes(query) ||
      item.category?.toLowerCase().includes(query);
    const inFilter = filterCategory === 'All' || item.category === filterCategory;
    return inSearch && inFilter;
  });

  const categories = ['All', ...new Set(expenses.map(e => e.category).filter(Boolean))];

  const totals = {
    total: expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0),
    thisMonth: expenses
      .filter(e => moment(e.expense_date).isSame(moment(), 'month'))
      .reduce((sum, e) => sum + parseFloat(e.amount), 0),
    today: expenses
      .filter(e => moment(e.expense_date).isSame(moment(), 'day'))
      .reduce((sum, e) => sum + parseFloat(e.amount), 0),
  };

  const renderAnalyticCards = () => (
    <View style={styles.analyticsShelf}>
      <View style={styles.shelfHeader}>
        <Text headline bold style={{ color: P.text }}>Expense Overview</Text>
        <Text caption2 style={{ color: P.subText }}>Visual insights</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>
        <AnalyticCard label="Total Spent" count={`₹${(totals.total / 1000).toFixed(1)}k`} icon="money-bill-wave" color={P.primary} bg="#F1F5F9" />
        <AnalyticCard label="This Month" count={`₹${(totals.thisMonth / 1000).toFixed(1)}k`} icon="calendar-alt" color={P.teal} bg="#E1F5FE" />
        <AnalyticCard label="Today" count={`₹${totals.today}`} icon="clock" color={P.purple} bg="#F3E5F5" />
      </ScrollView>
    </View>
  );

  const renderExpenseItem = ({ item }) => (
    <View style={styles.expenseCard}>
      <View style={styles.cardTop}>
        <View style={styles.titleInfo}>
          <View style={[styles.catIcon, { backgroundColor: getCategoryColor(item.category) + '15' }]}>
            <Icon name={getCategoryIcon(item.category)} size={14} color={getCategoryColor(item.category)} />
          </View>
          <View>
            <Text subhead bold style={{ color: P.text }}>{item.title}</Text>
            <Text overline bold style={{ color: P.subText }}>{item.category?.toUpperCase()}</Text>
          </View>
        </View>
        <Text title3 bold style={{ color: P.accent }}>₹{item.amount}</Text>
      </View>

      <View style={styles.cardMid}>
        <DetailRow icon="user-tie" label="Paid to" value={item.paid_to || 'N/A'} />
        <DetailRow icon="credit-card" label="Method" value={item.payment_mode} />
        <DetailRow icon="calendar-day" label="Date" value={moment(item.expense_date).format('DD MMM, YYYY')} />
      </View>

      {item.notes ? (
        <View style={styles.noteBox}>
          <Text caption2 italic style={{ color: P.subText }}>"{item.notes}"</Text>
        </View>
      ) : null}

      <View style={styles.cardFooter}>
        <View style={styles.footerLeft}>
          {item.attachment_full_url ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {item.attachment_full_url.split(',').map((url, idx) => {
                let fullUrl = url.trim();
                if (!fullUrl.startsWith('http')) {
                  fullUrl = `https://buildncraft.in/admin/${fullUrl}`;
                }
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.attachBtn, { marginRight: 10 }]}
                    onPress={() => Linking.openURL(fullUrl)}
                  >
                    <Icon name="paperclip" size={12} color={P.info} />
                    <Text overline bold style={{ color: P.info, marginLeft: 5 }}>
                      {item.attachment_full_url.split(',').length > 1 ? `REC ${idx + 1}` : 'VIEW RECEIPT'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          ) : (
            <Text overline style={{ color: P.border }}>NO ATTACHMENT</Text>
          )}
        </View>
        <View style={styles.actions}>
          {checkPerm('expenses', 'edit') && (
            <TouchableOpacity style={styles.actionBtn} onPress={() => openEditModal(item)}>
              <Icon name="edit" size={14} color={P.subText} />
            </TouchableOpacity>
          )}
          {checkPerm('expenses', 'delete') && (
            <TouchableOpacity style={[styles.actionBtn, { marginLeft: 10 }]} onPress={() => handleDeleteExpense(item.id)}>
              <Icon name="trash-alt" size={14} color={P.accent} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <AdminBaseScreen
      title="Expense Dashboard"
      renderTitle={() => null}
      style={{ backgroundColor: P.bg }}
    >
      <StatusBar barStyle="dark-content" />
      <View style={{ flex: 1 }}>
        <View style={styles.header}>
          <View>
            <Text title2 bold style={{ color: P.text }}>Expenses</Text>
            <Text caption1 style={{ color: P.subText }}>Manage company spending</Text>
          </View>
          {checkPerm('expenses', 'add') && (
            <TouchableOpacity style={styles.addBtn} onPress={() => { resetForm(); setModalVisible(true); }}>
              <Icon name="plus" size={14} color="#FFF" />
              <Text caption1 bold style={{ color: '#FFF', marginLeft: 6 }}>Add Expense</Text>
            </TouchableOpacity>
          )}
        </View>

        {renderAnalyticCards()}

        <View style={styles.searchContainer}>
          <View style={styles.searchWrapper}>
            <Icon name="search" size={16} color={P.subText} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by title, category, or person..."
              placeholderTextColor={P.subText}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat}
                onPress={() => setFilterCategory(cat)}
                style={[styles.filterTab, filterCategory === cat && styles.filterTabActive]}
              >
                <Text overline bold style={{ color: filterCategory === cat ? '#FFF' : P.subText }}>{cat.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <FlatList
          data={filteredExpenses}
          renderItem={renderExpenseItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Icon name="receipt" size={50} color={P.border} />
              <Text body2 style={{ color: P.subText, marginTop: 15 }}>No expenses found.</Text>
            </View>
          }
        />

        {/* Add/Edit Modal */}
        <Modal visible={modalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text title3 bold>{editingExpense ? 'Edit Expense' : 'Add New Expense'}</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Icon name="times" size={20} color={P.subText} />
                </TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                <InputGroup label="Title *" value={formData.title} onChange={t => setFormData({ ...formData, title: t })} placeholder="e.g. Office Rent" />
                <View style={styles.row}>
                  <View style={{ flex: 1, marginRight: 10 }}>
                    <InputGroup label="Amount (₹) *" value={formData.amount} onChange={t => setFormData({ ...formData, amount: t })} keyboardType="numeric" placeholder="0.00" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <InputGroup label="Date" value={formData.expense_date} onChange={t => setFormData({ ...formData, expense_date: t })} placeholder="YYYY-MM-DD" />
                  </View>
                </View>
                <InputGroup label="Category" value={formData.category} onChange={t => setFormData({ ...formData, category: t })} placeholder="e.g. Rent, Salary, Utility" />
                <InputGroup label="Paid To" value={formData.paid_to} onChange={t => setFormData({ ...formData, paid_to: t })} placeholder="e.g. Vendor Name" />
                <InputGroup label="Payment Mode" value={formData.payment_mode} onChange={t => setFormData({ ...formData, payment_mode: t })} placeholder="Cash, Bank Transfer, Card" />
                <Text caption1 bold style={{ marginBottom: 8, marginTop: 15, color: P.text }}>Receipt Photo / File</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <TouchableOpacity 
                    style={[styles.captureBtn, { flex: 1, height: 50, flexDirection: 'row', backgroundColor: P.infoBg, borderColor: P.info }]} 
                    onPress={handleCamera}
                  >
                    <Icon name="camera" size={16} color={P.info} />
                    <Text caption2 bold style={{ color: P.info, marginLeft: 8 }}>Camera</Text>
                  </TouchableOpacity>
                  <View style={{ width: 10 }} />
                  <TouchableOpacity 
                    style={[styles.captureBtn, { flex: 1, height: 50, flexDirection: 'row', backgroundColor: P.successBg, borderColor: P.success }]} 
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
                            <Icon name="receipt" size={30} color={P.subText} />
                            <Text caption2 style={{ marginTop: 5, color: P.subText }} numberOfLines={1}>{file.fileName}</Text>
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

                <Button full loading={saveLoading} style={{ marginTop: 20, marginBottom: 40 }} onPress={handleSaveExpense}>
                  {editingExpense ? 'Update Expense' : 'Save Expense'}
                </Button>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    </AdminBaseScreen>
  );
};

// --- Helpers ---

const AnalyticCard = ({ label, count, color, bg, icon }) => (
  <View style={styles.anaCard}>
    <View style={styles.anaIconRow}>
      <View style={[styles.cardIconWrap, { backgroundColor: bg }]}>
        <Icon name={icon} size={14} color={color} />
      </View>
      <Text title3 bold style={{ color: P.text }}>{count}</Text>
    </View>
    <Text overline bold style={{ color: P.subText, marginTop: 10 }}>{label.toUpperCase()}</Text>
  </View>
);

const DetailRow = ({ icon, label, value }) => (
  <View style={styles.detailRow}>
    <Icon name={icon} size={10} color={P.subText} style={{ width: 14 }} />
    <Text caption2 style={{ color: P.subText, marginLeft: 5 }}>{label}: </Text>
    <Text caption2 bold style={{ color: P.text }}>{value}</Text>
  </View>
);

const InputGroup = ({ label, value, onChange, ...rest }) => (
  <View style={styles.inputGroupStyle}>
    <Text caption1 bold style={{ marginBottom: 8, color: P.text }}>{label}</Text>
    <TextInput
      style={[styles.modalInputStyle, rest.multiline && { height: 80, textAlignVertical: 'top' }]}
      value={value}
      onChangeText={onChange}
      placeholderTextColor="#94A3B8"
      {...rest}
    />
  </View>
);

const getCategoryColor = (cat) => {
  switch (cat?.toLowerCase()) {
    case 'rent': return P.purple;
    case 'salary': return P.teal;
    case 'utility': return P.info;
    case 'marketing': return P.accent;
    default: return P.primary;
  }
};

const getCategoryIcon = (cat) => {
  switch (cat?.toLowerCase()) {
    case 'rent': return 'building';
    case 'salary': return 'user-graduate';
    case 'utility': return 'bolt';
    case 'marketing': return 'ad';
    default: return 'receipt';
  }
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 15, paddingBottom: 20,
  },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: P.primary,
    paddingHorizontal: 15, paddingVertical: 10, borderRadius: 25, elevation: 3
  },
  analyticsShelf: {
    backgroundColor: '#FFF', paddingVertical: 20, borderBottomLeftRadius: 10, borderBottomRightRadius: 10,
    marginBottom: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3
  },
  shelfHeader: { paddingHorizontal: 20, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  anaCard: {
    minWidth: 140, backgroundColor: '#FFF', borderRadius: 18, padding: 12, marginRight: 12, height: 80,
    borderWidth: 1, borderColor: P.border, justifyContent: 'center'
  },
  anaIconRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardIconWrap: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  searchContainer: { paddingHorizontal: 20, marginBottom: 15 },
  searchWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: 15, paddingHorizontal: 15, height: 50, borderWidth: 1, borderColor: P.border,
  },
  searchInput: { flex: 1, marginLeft: 10, color: P.text, fontSize: 14, paddingVertical: 0 },
  filterScroll: { marginTop: 12 },
  filterTab: { paddingHorizontal: 15, paddingVertical: 6, borderRadius: 20, backgroundColor: '#FFF', borderWidth: 1, borderColor: P.border, marginRight: 8 },
  filterTabActive: { backgroundColor: P.primary, borderColor: P.primary },
  expenseCard: {
    backgroundColor: '#FFF', borderRadius: 20, padding: 18, marginBottom: 15,
    borderWidth: 1, borderColor: P.border, elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 10
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
  titleInfo: { flexDirection: 'row', alignItems: 'center' },
  catIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  cardMid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  detailRow: { flexDirection: 'row', alignItems: 'center', width: '50%', marginBottom: 6 },
  noteBox: { backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10, marginBottom: 15 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 12 },
  footerLeft: { flex: 1 },
  attachBtn: { flexDirection: 'row', alignItems: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center' },
  actionBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  inputGroupStyle: { marginBottom: 15 },
  modalInputStyle: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: P.border, borderRadius: 12, paddingHorizontal: 12, height: 50, color: P.text, fontSize: 14 },
  row: { flexDirection: 'row' },
  emptyWrap: { alignItems: 'center', marginTop: 60, opacity: 0.5 },
  cameraContainer: {
    marginTop: 5,
    marginBottom: 20
  },
  captureBtn: {
    height: 120,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: P.border,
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
  }
});

export default AdminExpenses;
