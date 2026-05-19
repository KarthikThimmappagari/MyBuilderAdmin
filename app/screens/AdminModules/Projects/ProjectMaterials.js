import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { View, ScrollView, StyleSheet, TouchableOpacity, Dimensions, Modal, Alert, TextInput, ActivityIndicator } from 'react-native';
import { Icon, Text, Button } from '@/components';
import moment from 'moment';

const { width } = Dimensions.get('window');

const P = {
  bg: '#F5F7FA', primary: '#2C3E50', secondary: '#34495E', accent: '#E74C3C',
  text: '#2C3E50', subText: '#7F8C8D', card: '#FFFFFF', border: '#E0E6ED',
  success: '#27AE60', warning: '#F39C12', danger: '#C0392B', info: '#2980B9'
};

const MATERIALS_API = 'https://buildncraft.in/api/admin/projects/materials.php';

const DropdownField = ({ label, value, options, onSelect, placeholder = 'Select...' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const filtered = options.filter(opt => {
    const label = (typeof opt === 'object' ? (opt.label || opt.name || opt.material_name || opt.party_name || opt.unit_name || opt.value) : opt).toLowerCase();
    return label.includes(search.toLowerCase());
  });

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
          <View style={{ padding: 8, borderBottomWidth: 1, borderBottomColor: P.border }}>
            <TextInput
              placeholder="Search..."
              style={{ fontSize: 12, padding: 4 }}
              value={search}
              onChangeText={setSearch}
            />
          </View>
          <ScrollView nestedScrollEnabled={true}>
            {filtered.map((opt, i) => (
              <TouchableOpacity
                key={i}
                style={styles.dropdownItem}
                onPress={() => { onSelect(opt); setIsOpen(false); setSearch(''); }}
              >
                <Text caption1 style={{ color: P.text }}>
                  {typeof opt === 'object' ? (opt.label || opt.name || opt.material_name || opt.party_name || opt.unit_name || opt.value) : opt}
                </Text>
              </TouchableOpacity>
            ))}
            {filtered.length === 0 && (
              <View style={styles.dropdownItem}>
                <Text caption2 style={{ color: P.subText }}>No options available</Text>
              </View>
            )}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

export default function ProjectMaterials({ projectId }) {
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
      'attendance': 'attendance_menu',
      'material': 'material_menu',
      'materials': 'material_menu'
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

  const [activeTab, setActiveTab] = useState('inventory');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [materialsLibrary, setMaterialsLibrary] = useState([]);
  const [availableMaterials, setAvailableMaterials] = useState([]);
  const [parties, setParties] = useState([]);
  const [otherProjects, setOtherProjects] = useState([]);
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [units, setUnits] = useState([]);

  // Modal states
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isSelectorVisible, setIsSelectorVisible] = useState(false);
  const [modalType, setModalType] = useState(''); // request, receive, usage, transfer, return
  const [formData, setFormData] = useState({});
  const [formItems, setFormItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const tabs = [
    { key: 'inventory', label: 'Inventory' },
    { key: 'requested', label: 'Requested' },
    { key: 'received', label: 'Received' },
    { key: 'used', label: 'Used' },
    { key: 'transferred', label: 'Transferred' },
    { key: 'returned', label: 'Return' }
  ];

  useEffect(() => {
    setData([]);
    fetchData();
    fetchDependencies();
  }, [activeTab]);

  const fetchDependencies = async () => {
    try {
      const urls = [
        `${MATERIALS_API}?project_id=${projectId}&type=library`,
        `${MATERIALS_API}?project_id=${projectId}&type=available`,
        `${MATERIALS_API}?project_id=${projectId}&type=parties`,
        `${MATERIALS_API}?project_id=${projectId}&type=other_projects`,
        `${MATERIALS_API}?project_id=${projectId}&type=approved_requests`,
        `${MATERIALS_API}?project_id=${projectId}&type=units`
      ];

      const [libRes, availRes, partRes, projRes, reqRes, unitRes] = await Promise.all(
        urls.map(url => fetch(url).then(r => r.json()))
      );

      if (libRes.status) setMaterialsLibrary(libRes.materials || []);
      if (availRes.status) setAvailableMaterials(availRes.materials || []);
      if (partRes.status) setParties(partRes.parties || []);
      if (projRes.status) setOtherProjects(projRes.projects || []);
      if (reqRes.status) setApprovedRequests(reqRes.requests || []);
      if (unitRes.status) setUnits(unitRes.units || []);
    } catch (e) {
      console.log('Error fetching dependencies:', e);
    }
  };

  useEffect(() => {
    if (modalType === 'receive') {
      const subtotal = formItems.reduce((acc, item) => acc + (parseFloat(item.line_total) || 0), 0);
      const gstPercent = parseFloat(formData.gst_percent) || 0;
      const gstAmount = subtotal * (gstPercent / 100);
      const transport = parseFloat(formData.transport_charges) || 0;
      const labour = parseFloat(formData.labour_charges) || 0;
      const discount = parseFloat(formData.discount_amount) || 0;
      const grandTotal = subtotal + gstAmount + transport + labour - discount;

      if (
        formData.gst_amount !== gstAmount.toFixed(2) ||
        formData.grand_total !== grandTotal.toFixed(2)
      ) {
        setFormData(prev => ({
          ...prev,
          gst_amount: gstAmount.toFixed(2),
          grand_total: grandTotal.toFixed(2)
        }));
      }
    }
  }, [formItems, formData.gst_percent, formData.transport_charges, formData.labour_charges, formData.discount_amount, modalType]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${MATERIALS_API}?project_id=${projectId}&type=${activeTab}`);
      const result = await response.json();
      console.log("result,", result);

      if (result.status) {
        setData(result.data || result.materials || result.grouped || []);
      } else {
        setData([]);
      }
    } catch (error) {
      console.log("Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (deleteId) => {
    Alert.alert('Delete Record', 'Are you sure you want to delete this record?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            const body = { project_id: projectId, type: activeTab, delete_id: deleteId };
            const response = await fetch(MATERIALS_API, {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body)
            });
            const result = await response.json();
            if (result.status) {
              fetchData();
              fetchDependencies();
            } else {
              Alert.alert('Error', result.message || 'Failed to delete');
            }
          } catch (e) {
            Alert.alert('Error', 'An error occurred while deleting.');
          }
        }
      }
    ]);
  };

  const handleAction = async (action, additionalData = {}) => {
    setLoading(true);
    try {
      const body = { project_id: projectId, action, ...additionalData };
      const response = await fetch(MATERIALS_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', result.message || 'Action successful');
        setIsModalVisible(false);
        fetchData();
        fetchDependencies();
      } else {
        Alert.alert('Error', result.message || 'Action failed');
      }
    } catch (error) {
      Alert.alert('Error', 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const openFormModal = (type) => {
    setModalType(type);
    setFormData({});
    setFormItems([{ id: Date.now(), material_id: '', quantity: '', unit: '', unit_price: '', line_total: '' }]);
    setIsModalVisible(true);
  };

  const updateFormItem = (id, key, value) => {
    const updated = formItems.map(item => {
      if (item.id === id) {
        const newItem = { ...item, [key]: value };
        if (key === 'material_id') {
          const libraryTypes = ['request', 'receive'];
          const source = libraryTypes.includes(modalType) ? materialsLibrary : availableMaterials;
          const mat = source.find(m => m.id === value);
          if (mat) newItem.unit = mat.unit;
        }
        if (key === 'quantity' || key === 'unit_price') {
          const qty = parseFloat(newItem.quantity) || 0;
          const price = parseFloat(newItem.unit_price) || 0;
          newItem.line_total = (qty * price).toFixed(2);
        }
        return newItem;
      }
      return item;
    });
    setFormItems(updated);
  };

  const addFormItem = () => {
    setFormItems([...formItems, { id: Date.now(), material_id: '', quantity: '', unit: '', unit_price: '', line_total: '' }]);
  };

  const removeFormItem = (id) => {
    if (formItems.length > 1) {
      setFormItems(formItems.filter(item => item.id !== id));
    }
  };

  const handleSubmit = () => {
    const cleanedItems = formItems.filter(item => item.material_id).map(item => ({
      material_id: item.material_id,
      quantity: parseFloat(item.quantity) || 0,
      unit: item.unit || '',
      unit_price: parseFloat(item.unit_price) || 0,
      line_total: parseFloat(item.line_total) || 0
    }));

    if (cleanedItems.length === 0) return Alert.alert('Error', 'Please add at least one material.');

    const commonData = {
      note: formData.note || '',
      request_date: formData.date || moment().format('YYYY-MM-DD'),
      received_date: formData.date || moment().format('YYYY-MM-DD'),
      used_date: formData.date || moment().format('YYYY-MM-DD'),
      transfer_date: formData.date || moment().format('YYYY-MM-DD'),
      return_date: formData.date || moment().format('YYYY-MM-DD'),
    };

    if (modalType === 'request') {
      handleAction('request', {
        ...commonData,
        vendor_id: formData.vendor_id,
        materials: cleanedItems
      });
    } else if (modalType === 'receive') {
      if (!formData.request_id) return Alert.alert('Error', 'Please select an approved request MR No.');
      handleAction('receive', {
        ...commonData,
        request_id: formData.request_id,
        party_name: formData.party_name,
        grn_no: formData.grn_no,
        delivery_challan: formData.delivery_challan,
        vehicle_number: formData.vehicle_number,
        gst_percent: parseFloat(formData.gst_percent) || 0,
        gst_amount: parseFloat(formData.gst_amount) || 0,
        transport_charges: parseFloat(formData.transport_charges) || 0,
        labour_charges: parseFloat(formData.labour_charges) || 0,
        discount_amount: parseFloat(formData.discount_amount) || 0,
        grand_total: parseFloat(formData.grand_total) || 0,
        materials: cleanedItems
      });
    } else if (modalType === 'usage') {
      handleAction('usage', { ...commonData, materials: cleanedItems });
    } else if (modalType === 'transfer') {
      if (!formData.to_project_id) return Alert.alert('Error', 'Please select a destination project.');
      handleAction('transfer', { ...commonData, to_project_id: formData.to_project_id, materials: cleanedItems });
    } else if (modalType === 'return') {
      handleAction('return', {
        ...commonData,
        vendor_id: formData.vendor_id,
        return_reason: formData.return_reason,
        materials: cleanedItems
      });
    }
  };

  const renderInventory = (items = []) => (
    <View>
      {Array.isArray(items) && items.map((item, index) => {
        let statusColor = P.success;
        let statusText = 'In Stock';
        const stock = parseFloat(item.current_stock);

        const received = parseFloat(item.total_received);

        if (stock <= 0) { statusColor = P.danger; statusText = 'Out of Stock'; }
        else if (received > 0 && stock < (0.2 * received)) { statusColor = P.warning; statusText = 'Low Stock'; }

        return (
          <View key={index} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text body1 bold style={{ color: P.text }}>{item.material_name}</Text>
              <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                <Text caption2 bold style={{ color: statusColor }}>{statusText}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text caption2 style={{ color: P.subText }}>Received</Text>
                <Text body2 bold style={{ color: P.text }}>{item.total_received || 0}</Text>
              </View>
              <View style={styles.statBox}>
                <Text caption2 style={{ color: P.subText }}>Used</Text>
                <Text body2 bold style={{ color: P.danger }}>{item.total_used || 0}</Text>
              </View>
              <View style={styles.statBox}>
                <Text caption2 style={{ color: P.subText }}>Transferred/Return</Text>
                <Text body2 bold style={{ color: P.warning }}>{(parseFloat(item.total_transferred || 0) + parseFloat(item.total_returned || 0))}</Text>
              </View>
              <View style={styles.statBox}>
                <Text caption2 style={{ color: P.subText }}>Stock</Text>
                <Text body2 bold style={{ color: P.primary }}>{stock} {item.unit}</Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );

  const renderListWithDelete = (items) => (
    <View>
      {items.map((item, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.cardHeader}>
            <View>
              <Text body1 bold style={{ color: P.text }}>{item.material_name || item.mr_no || item.grn_no || 'Record'}</Text>
              <Text caption1 style={{ color: P.subText }}>{moment(item.received_date || item.request_date || item.date || item.created_at).format('DD MMM YYYY')}</Text>
            </View>
            {item.id && checkPerm('material', 'delete') && (
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={{ padding: 5 }}>
                <Icon name="trash" size={16} color={P.danger} />
              </TouchableOpacity>
            )}
          </View>
          <View style={styles.divider} />
          {item.quantity && (
            <Text body2 style={{ color: P.text }}>Quantity: {item.quantity} {item.unit}</Text>
          )}
          {item.destination_project_name && (
            <Text body2 style={{ color: P.text }}>To: {item.destination_project_name}</Text>
          )}
          {item.vendor_name && (
            <Text body2 style={{ color: P.text }}>Vendor: {item.vendor_name}</Text>
          )}
          {item.amount > 0 && (
            <Text body2 style={{ color: P.text }}>Total: ₹{item.amount}</Text>
          )}
          {item.grand_total > 0 && (
            <Text body2 style={{ color: P.text }}>Grand Total: ₹{item.grand_total}</Text>
          )}
          {item.materials && Array.isArray(item.materials) && item.materials.map((m, i) => (
            <Text key={i} caption1 style={{ color: P.subText }}>
              • {m.material_name}: {m.quantity} {m.unit}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );

  const renderRequestedTabs = (items = []) => (
    <View>
      {items.map((req, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.cardHeader}>
            <View>
              <Text body1 bold style={{ color: P.text }}>{req.mr_no}</Text>
              <Text caption1 style={{ color: P.subText }}>{moment(req.request_date || req.date).format('DD MMM YYYY')}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[styles.statusBadge, {
                marginRight: 8,
                backgroundColor:
                  req.status?.toLowerCase() === 'approved' ? P.success + '20' :
                    req.status?.toLowerCase() === 'rejected' ? P.danger + '15' :
                      req.status?.toLowerCase() === 'received' ? P.info + '20' :
                        P.warning + '20'
              }]}>
                <Text caption2 bold style={{
                  color:
                    req.status?.toLowerCase() === 'approved' ? P.success :
                      req.status?.toLowerCase() === 'rejected' ? P.danger :
                        req.status?.toLowerCase() === 'received' ? P.info :
                          P.warning
                }}>
                  {req.status}
                </Text>
              </View>
              {req.id && checkPerm('material', 'delete') && (
                <TouchableOpacity onPress={() => handleDelete(req.id)} style={{ padding: 5 }}>
                  <Icon name="trash" size={14} color={P.danger} />
                </TouchableOpacity>
              )}
            </View>
          </View>
          <View style={styles.divider} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
            <Text body2 style={{ color: P.text }}>{req.material_name}</Text>
            <Text body2 bold style={{ color: P.text }}>{req.quantity} {req.unit}</Text>
          </View>
          {req.materials && req.materials.map((m, i) => (
            <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
              <Text body2 style={{ color: P.text }}>{m.material_name}</Text>
              <Text body2 bold style={{ color: P.text }}>{m.quantity} {m.unit}</Text>
            </View>
          ))}
          {req.status?.toLowerCase() === 'pending' && checkPerm('material', 'edit') && (
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 15 }}>
              <TouchableOpacity style={styles.outlineBtnDanger} onPress={() => handleAction('reject_request', { id: req.id })}>
                <Text caption1 bold style={{ color: P.danger }}>Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.primaryBtn, { marginLeft: 10 }]} onPress={() => handleAction('approve_request', { id: req.id })}>
                <Text caption1 bold style={{ color: '#FFF' }}>Approve</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}
    </View>
  );

  const renderContent = () => {
    if (loading) return <ActivityIndicator size="large" color={P.primary} style={{ marginTop: 50 }} />;

    let displayData = data;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (Array.isArray(data)) {
        displayData = data.filter(item =>
          (item.material_name || '').toLowerCase().includes(q) ||
          (item.mr_no || '').toLowerCase().includes(q) ||
          (item.grn_no || '').toLowerCase().includes(q) ||
          (item.vendor_name || '').toLowerCase().includes(q)
        );
      } else {
        const filteredGrouped = {};
        Object.entries(data).forEach(([date, items]) => {
          const filteredItems = items.filter(item =>
            (item.material_name || '').toLowerCase().includes(q) ||
            (item.mr_no || '').toLowerCase().includes(q) ||
            (item.grn_no || '').toLowerCase().includes(q) ||
            (item.vendor_name || '').toLowerCase().includes(q)
          );
          if (filteredItems.length > 0) filteredGrouped[date] = filteredItems;
        });
        displayData = filteredGrouped;
      }
    }

    const isEmpty = !displayData || (Array.isArray(displayData) && displayData.length === 0) || (typeof displayData === 'object' && !Array.isArray(displayData) && Object.keys(displayData).length === 0);

    if (isEmpty) return (
      <View style={styles.emptyState}>
        <Icon name="box-open" size={40} color={P.border} />
        <Text body1 style={{ color: P.subText, marginTop: 10 }}>No Data Found</Text>
      </View>
    );

    if (activeTab === 'inventory') return renderInventory(Array.isArray(displayData) ? displayData : []);

    if (!Array.isArray(displayData)) {
      return (
        <View>
          {Object.entries(displayData).sort((a, b) => b[0].localeCompare(a[0])).map(([date, items]) => (
            <View key={date} style={{ marginBottom: 20 }}>
              <View style={styles.dateHeader}>
                <Text caption1 bold style={{ color: P.subText }}>{moment(date).format('DD MMM YYYY')}</Text>
              </View>
              {activeTab === 'requested' ? renderRequestedTabs(items) : renderListWithDelete(items)}
            </View>
          ))}
        </View>
      );
    }

    return activeTab === 'requested' ? renderRequestedTabs(displayData) : renderListWithDelete(displayData);
  };

  return (
    <View style={styles.container}>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
          {tabs.map(tab => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.pillTab, activeTab === tab.key && styles.pillTabActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text caption1 bold style={{ color: activeTab === tab.key ? '#FFF' : P.subText }}>{tab.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.actionToolbar}>
        <View style={styles.searchContainer}>
          <Icon name="search" size={14} color={P.subText} style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search..."
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={P.subText}
          />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
        {renderContent()}
      </ScrollView>

      {/* Fixed Bottom Quick Action Bar */}
      {checkPerm('material', 'add') && (
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={[styles.quickBtn, { backgroundColor: '#ad262c' }]}
            onPress={() => openFormModal('request')}
          >
            <Text caption1 bold style={{ color: '#FFF' }}>+ Request</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.fabBtn}
            onPress={() => setIsSelectorVisible(true)}
          >
            <Icon name="plus" size={20} color="#FFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickBtn, { backgroundColor: '#0d263b' }]}
            onPress={() => openFormModal('receive')}
          >
            <Text caption1 bold style={{ color: '#FFF' }}>+ Received</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Transaction Selector Modal */}
      <Modal visible={isSelectorVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '80%' }]}>
            <View style={styles.modalHeader}>
              <Text headline bold style={{ color: P.text }}>Add Material Transaction</Text>
              <TouchableOpacity onPress={() => setIsSelectorVisible(false)}>
                <Icon name="times" size={20} color={P.subText} />
              </TouchableOpacity>
            </View>

            <View style={styles.selectorGrid}>
              {[
                { type: 'request', label: '+ Request', sub: 'Material Request', icon: 'file-alt', color: '#7B61FF' },
                { type: 'receive', label: '+ Receive', sub: 'GRN Entry', icon: 'truck-loading', color: '#27AE60' },
                { type: 'usage', label: '+ Usage', sub: 'Consumption', icon: 'hammer', color: '#E74C3C' },
                { type: 'transfer', label: '+ Transfer', sub: 'To Project', icon: 'exchange-alt', color: '#2980B9' },
                { type: 'return', label: '+ Return', sub: 'To Vendor', icon: 'undo', color: '#F39C12' },
              ].map((item, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.selectorCard}
                  onPress={() => {
                    setIsSelectorVisible(false);
                    setTimeout(() => openFormModal(item.type), 100);
                  }}
                >
                  <View style={[styles.iconCircle, { backgroundColor: item.color + '15' }]}>
                    <Icon name={item.icon} size={24} color={item.color} />
                  </View>
                  <Text body2 bold style={{ color: item.color, marginTop: 10 }}>{item.label}</Text>
                  <Text caption2 style={{ color: P.subText, marginTop: 4 }}>{item.sub}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Dynamic Form Modal */}
      <Modal visible={isModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text headline bold style={{ color: P.text, textTransform: 'capitalize' }}>
                {modalType.replace('_', ' ')} Material
              </Text>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <Icon name="times" size={18} color={P.subText} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>

              {/* Context Specific Fields */}
              <View style={{ marginBottom: 15 }}>
                <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>Date</Text>
                <TextInput
                  style={styles.modalInput}
                  value={formData.date || moment().format('YYYY-MM-DD')}
                  onChangeText={(t) => setFormData({ ...formData, date: t })}
                  placeholder="YYYY-MM-DD"
                />
              </View>

              {modalType === 'receive' && (
                <View>
                  <DropdownField
                    label="Approved Request"
                    value={formData.request_id || ''}
                    options={approvedRequests.map(r => ({ label: r.mr_no, value: r.mr_no }))}
                    onSelect={(req) => setFormData({ ...formData, request_id: req.value })}
                  />
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
                    <View style={{ width: '48%' }}>
                      <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>GRN No</Text>
                      <TextInput
                        style={styles.modalInput}
                        value={formData.grn_no}
                        onChangeText={(t) => setFormData({ ...formData, grn_no: t })}
                        placeholder="Leave blank for auto"
                      />
                    </View>
                    <View style={{ width: '48%' }}>
                      <DropdownField
                        label="Source Party"
                        value={parties.find(p => p.id === formData.party_name)?.party_name || ''}
                        options={parties}
                        onSelect={(p) => setFormData({ ...formData, party_name: p.id })}
                      />
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
                    <View style={{ width: '48%' }}>
                      <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>Challan No</Text>
                      <TextInput
                        style={styles.modalInput}
                        value={formData.delivery_challan}
                        onChangeText={(t) => setFormData({ ...formData, delivery_challan: t })}
                      />
                    </View>
                    <View style={{ width: '48%' }}>
                      <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>Vehicle No</Text>
                      <TextInput
                        style={styles.modalInput}
                        value={formData.vehicle_number}
                        onChangeText={(t) => setFormData({ ...formData, vehicle_number: t })}
                      />
                    </View>
                  </View>
                </View>
              )}

              {(modalType === 'request' || modalType === 'return') && (
                <DropdownField
                  label="Vendor"
                  value={parties.find(p => p.id === formData.vendor_id)?.party_name || ''}
                  options={parties}
                  onSelect={(p) => setFormData({ ...formData, vendor_id: p.id })}
                />
              )}

              {modalType === 'transfer' && (
                <DropdownField
                  label="Destination Project"
                  value={otherProjects.find(p => p.id === formData.to_project_id)?.name || ''}
                  options={otherProjects}
                  onSelect={(p) => setFormData({ ...formData, to_project_id: p.id })}
                />
              )}

              {modalType === 'usage' && (
                <View style={{ marginBottom: 15 }}>
                  <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>Note / Location of Use</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={formData.note}
                    onChangeText={(t) => setFormData({ ...formData, note: t })}
                    multiline
                  />
                </View>
              )}

              {modalType === 'return' && (
                <View style={{ marginBottom: 15 }}>
                  <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>Return Reason</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={formData.return_reason}
                    onChangeText={(t) => setFormData({ ...formData, return_reason: t })}
                  />
                </View>
              )}

              {/* Material Items */}
              {formItems.map((item, index) => (
                <View key={item.id} style={styles.itemBox}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text caption1 bold style={{ color: P.primary }}>Item {index + 1}</Text>
                    {formItems.length > 1 && (
                      <TouchableOpacity onPress={() => removeFormItem(item.id)}>
                        <Icon name="trash" size={14} color={P.danger} />
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={styles.divider} />

                  <DropdownField
                    label="Material"
                    value={
                      (() => {
                        const libraryTypes = ['request', 'receive'];
                        const source = libraryTypes.includes(modalType) ? materialsLibrary : availableMaterials;
                        return source.find(m => m.id === item.material_id)?.material_name || '';
                      })()
                    }
                    options={['request', 'receive'].includes(modalType) ? materialsLibrary : availableMaterials}
                    onSelect={(m) => updateFormItem(item.id, 'material_id', m.id)}
                  />

                  {['usage', 'transfer', 'return'].includes(modalType) && item.material_id && (
                    <View style={{ marginTop: -10, marginBottom: 15, flexDirection: 'row', alignItems: 'center' }}>
                      <Icon name="info-circle" size={12} color={P.info} style={{ marginRight: 5 }} />
                      <Text caption2 bold style={{ color: P.info }}>
                        Available Stock: {availableMaterials.find(m => m.id === item.material_id)?.current_stock || 0} {item.unit}
                      </Text>
                    </View>
                  )}

                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View style={{ width: '48%' }}>
                      <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>Quantity</Text>
                      <TextInput
                        keyboardType="numeric"
                        style={styles.modalInput}
                        value={item.quantity}
                        onChangeText={(t) => updateFormItem(item.id, 'quantity', t)}
                        placeholder="0"
                      />
                    </View>
                    <View style={{ width: '48%' }}>
                      <DropdownField
                        label="Unit"
                        value={item.unit}
                        options={units}
                        onSelect={(u) => updateFormItem(item.id, 'unit', u.unit_name)}
                        placeholder="Unit"
                      />
                    </View>
                  </View>

                  {modalType === 'receive' && (
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 }}>
                      <View style={{ width: '48%' }}>
                        <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>Unit Price (₹)</Text>
                        <TextInput
                          keyboardType="numeric"
                          style={styles.modalInput}
                          value={item.unit_price}
                          onChangeText={(t) => updateFormItem(item.id, 'unit_price', t)}
                          placeholder="0.00"
                        />
                      </View>
                      <View style={{ width: '48%' }}>
                        <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>Line Total (₹)</Text>
                        <TextInput
                          editable={false}
                          style={[styles.modalInput, { backgroundColor: '#F0F3F6' }]}
                          value={item.line_total}
                          placeholder="0.00"
                        />
                      </View>
                    </View>
                  )}
                </View>
              ))}

              <TouchableOpacity style={styles.addItemBtn} onPress={addFormItem}>
                <Text caption1 bold style={{ color: P.primary }}>+ Add Another Material</Text>
              </TouchableOpacity>

              {modalType === 'receive' && (
                <View style={styles.itemBox}>
                  <Text caption1 bold style={{ color: P.primary, marginBottom: 10 }}>Charges & Totals</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                    {[
                      { label: 'GST %', key: 'gst_percent' },
                      { label: 'GST Amount', key: 'gst_amount' },
                      { label: 'Transport', key: 'transport_charges' },
                      { label: 'Labour', key: 'labour_charges' },
                      { label: 'Discount', key: 'discount_amount' },
                      { label: 'Grand Total', key: 'grand_total', bold: true },
                    ].map(f => (
                      <View key={f.key} style={{ width: '48%', marginBottom: 10 }}>
                        <Text caption2 bold style={{ color: P.subText, marginBottom: 5 }}>{f.label}</Text>
                        <TextInput
                          keyboardType="numeric"
                          editable={f.key !== 'gst_amount' && f.key !== 'grand_total'}
                          style={[
                            styles.modalInput,
                            f.bold && { borderColor: P.primary, fontWeight: 'bold' },
                            (f.key === 'gst_amount' || f.key === 'grand_total') && { backgroundColor: '#F0F3F6' }
                          ]}
                          value={formData[f.key]}
                          onChangeText={(t) => setFormData({ ...formData, [f.key]: t })}
                          placeholder="0.00"
                        />
                      </View>
                    ))}
                  </View>
                </View>
              )}

            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={[styles.primaryBtn, { width: '100%', alignItems: 'center' }]} onPress={handleSubmit}>
                <Text body2 bold style={{ color: '#FFF' }}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: -10, // Adjust spacing from parent
  },
  tabScroll: {
    paddingBottom: 15,
    paddingHorizontal: 0
  },
  pillTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFF',
    marginRight: 10,
    borderWidth: 1,
    borderColor: P.border,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  pillTabActive: {
    backgroundColor: P.primary,
    borderColor: P.primary
  },
  actionToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginRight: 10,
    height: 40
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: P.text,
    padding: 0
  },
  primaryBtn: {
    backgroundColor: P.primary,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  outlineBtn: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: P.primary,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  outlineBtnDanger: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: P.danger,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: P.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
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
  },
  divider: {
    height: 1,
    backgroundColor: P.border,
    marginVertical: 12
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  statBox: {
    alignItems: 'center',
    width: '24%'
  },
  dateHeader: {
    backgroundColor: '#EDF2F7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginBottom: 10,
    alignSelf: 'flex-start'
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: P.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: P.border,
    borderStyle: 'dashed',
    marginTop: 20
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
    height: '90%'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: P.border,
    paddingBottom: 15
  },
  modalFooter: {
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: P.border
  },
  itemBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    padding: 15,
    marginBottom: 15
  },
  modalInput: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 50,
    color: P.text,
    fontSize: 14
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
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F3F6'
  },
  addItemBtn: {
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: P.primary,
    borderStyle: 'dashed',
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20
  },
  quickBtn: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10
  },
  bottomBar: {
    position: 'absolute',
    bottom: 20,
    left: 15,
    right: 15,
    flexDirection: 'row',
    alignItems: 'center',
    // backgroundColor: 'rgba(255,255,255,0.98)',
    paddingVertical: 10,
    borderRadius: 12,
    // elevation: 10,
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: -2 },
    // shadowOpacity: 0.1,
    // shadowRadius: 10,
    zIndex: 999
  },
  fabBtn: {
    width: 50,
    height: 50,
    borderRadius: 30,
    backgroundColor: '#0d263b',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    // marginTop: -20
  },
  selectorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 10
  },
  selectorCard: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#F1F3F5'
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center'
  }
});
