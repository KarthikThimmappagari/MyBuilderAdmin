
import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  StatusBar,
  Linking
} from 'react-native';
import { Text, Icon, Button } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';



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
  successBg: '#E8F5E9',
  warning: '#F39C12',
  warningBg: '#FEF9E7',
  info: '#3498DB',
  infoBg: '#EBF5FB',
  purple: '#8E44AD',
  teal: '#16A085',
};

const LeadDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { leadId } = route.params;
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [lead, setLead] = useState(null);
  const [followupModalVisible, setFollowupModalVisible] = useState(false);
  const [convertModalVisible, setConvertModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);

  // Forms
  const [followupData, setFollowupData] = useState({
    response: '',
    note: '',
    next_followup_date: '',
  });

  const [convertData, setConvertData] = useState({
    project_name: '',
    project_address: '',
  });

  const [editData, setEditData] = useState({
    name: '',
    phone: '',
    email: '',
    location: '',
    land_area: '',
    facing: '',
    road: '',
    road_details: '',
    requirement: ''
  });

  const { user } = useSelector((state) => state.auth);
  const { permissions: rolesPermissions } = useSelector((state) => state.role);
  const userRolePermissions = user ? rolesPermissions[user?.role_id] : null;
  const isSuperAdmin = user?.role_id == 10;

  const checkPerm = (module, action = 'view') => {
    if (isSuperAdmin) return true;
    if (!userRolePermissions) return true;

    // Map to 'crm' as it's the module key in your data
    const apiModule = (module === 'leads' || module === 'crm') ? 'crm' : module;

    const modulePerms = userRolePermissions.module_permissions?.[apiModule];
    if (modulePerms && modulePerms[action]) {
      return true;
    }
    return false;
  };

  const API_URL = 'https://buildncraft.in/api/admin/crm.php?id=';

  const makeCall = (phone) => {
    if (phone) Linking.openURL(`tel:${phone}`);
  };

  const sendEmail = (email) => {
    if (email && email !== 'N/A') Linking.openURL(`mailto:${email}`);
    else Alert.alert('Error', 'Email address not available');
  };

  const sendMessage = (phone) => {
    if (phone) Linking.openURL(`sms:${phone}`);
  };

  useEffect(() => {
    fetchLeadDetails();
  }, [leadId]);

  const fetchLeadDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}${leadId}`);
      const result = await response.json();
      if (result.status && result.lead) {
        setLead(result.lead);
        setEditData({
          name: result.lead.name || '',
          phone: result.lead.phone || '',
          email: result.lead.email || '',
          location: result.lead.location || '',
          land_area: result.lead.land_area || '',
          facing: result.lead.facing || '',
          road: result.lead.road || '',
          road_details: result.lead.road_details || '',
          requirement: result.lead.requirement || '',
        });
        setConvertData({
          project_name: (result.lead.name || 'New') + "'s Project",
          project_address: result.lead.location || '',
        });
      } else {
        Alert.alert('Error', result.message || 'Failed to fetch lead details');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Network request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_status',
          id: leadId,
          status: newStatus
        }),
      });
      const result = await response.json();
      if (result.status) {
        setStatusModalVisible(false);
        fetchLeadDetails();
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Network error');
    }
  };

  const handleUpdateLead = async () => {
    try {
      const response = await fetch(API_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: leadId,
          ...editData
        }),
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', 'Lead details updated');
        setEditModalVisible(false);
        fetchLeadDetails();
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Network error');
    }
  };

  const handleAddFollowup = async () => {
    if (!followupData.response) {
      Alert.alert('Error', 'Please enter a response');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_followup',
          lead_id: leadId,
          response: followupData.response,
          note: followupData.note,
          next_followup_date: followupData.next_followup_date,
          user_id: 1,
        }),
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', 'Followup added');
        setFollowupModalVisible(false);
        setFollowupData({ response: '', note: '', next_followup_date: '' });
        fetchLeadDetails();
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Network request failed');
    }
  };

  const handleConvert = async () => {
    if (!convertData.project_name || !convertData.project_address) {
      Alert.alert('Error', 'Please fill required fields');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'convert',
          lead_id: leadId,
          project_name: convertData.project_name,
          project_address: convertData.project_address,
        }),
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert(
          'Converted Successfully',
          `Project created.\n\nClient Credentials:\nUser: ${result.credentials.username}\nPass: ${result.credentials.password}`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Network request failed');
    }
  };

  if (loading) {
    return (
      <AdminBaseScreen showBackButton onBackPress={() => navigation.goBack()} title="Loading...">
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={P.primary} />
        </View>
      </AdminBaseScreen>
    );
  }

  if (!lead) return null;

  const statusColors = {
    new: P.info,
    followup: P.warning,
    converted: P.success,
    fake: P.accent,
    not_interested: P.subText
  };

  return (
    <AdminBaseScreen showBackButton onBackPress={() => navigation.goBack()} title={lead.ref_no}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>

        {/* Profile Card */}
        <View style={styles.headerCard}>
          {checkPerm('crm', 'edit') && (
            <TouchableOpacity
              style={styles.editBtnTop}
              onPress={() => setEditModalVisible(true)}
            >
              <Icon name="edit" size={16} color={P.subText} />
            </TouchableOpacity>
          )}

          <View style={styles.avatarLarge}>
            <Text title1 bold style={{ color: P.teal }}>{lead.name ? lead.name.charAt(0) : '?'}</Text>
          </View>
          <Text title3 bold style={{ color: P.text, marginTop: 10 }}>{lead.name || 'Unnamed Lead'}</Text>

          <TouchableOpacity
            style={[styles.statusBadge, { backgroundColor: (statusColors[lead.status] || P.subText) + '15' }]}
            onPress={() => {
              if (checkPerm('crm', 'edit')) {
                setStatusModalVisible(true);
              } else {
                Alert.alert('Access Denied', 'You do not have permission to change status.');
              }
            }}
          >
            <Text caption1 bold style={{ color: statusColors[lead.status] || P.subText }}>
              {lead.status.toUpperCase()} {checkPerm('crm', 'edit') ? '▾' : ''}
            </Text>
          </TouchableOpacity>

          <View style={styles.actionRowHeader}>
            <TouchableOpacity style={styles.headerActionBtn} onPress={() => makeCall(lead.phone)}>
              <Icon name="phone" size={16} color={P.success} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerActionBtn} onPress={() => sendEmail(lead.email)}>
              <Icon name="envelope" size={16} color={P.info} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerActionBtn} onPress={() => sendMessage(lead.phone)}>
              <Icon name="comment" size={16} color={P.purple} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Lead Details */}
        <View style={styles.section}>
          <Text headline bold style={styles.sectionTitle}>Basic Details</Text>
          <View style={styles.detailsGrid}>
            <DetailItem label="Phone" value={lead.phone} icon="phone-alt" />
            <DetailItem label="Email" value={lead.email || 'N/A'} icon="envelope" />
            <DetailItem label="Location" value={lead.location || 'N/A'} icon="map-marker-alt" />
            <DetailItem label="Land Area" value={lead.land_area || 'N/A'} icon="vector-square" />
            <DetailItem label="Facing" value={lead.facing || 'N/A'} icon="compass" />
            <DetailItem label="Source" value={lead.source || 'App'} icon="link" />
          </View>
        </View>

        {lead.requirement && (
          <View style={styles.section}>
            <Text headline bold style={styles.sectionTitle}>Requirement</Text>
            <View style={styles.requirementBox}>
              <Text body2 style={{ color: P.text }}>{lead.requirement}</Text>
            </View>
          </View>
        )}

        {/* Followups */}
        <View style={styles.section}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
            <Text headline bold style={{ color: P.text }}>Followup Timeline</Text>
            {checkPerm('crm', 'add') && (
              <TouchableOpacity style={styles.addSmallBtn} onPress={() => setFollowupModalVisible(true)}>
                <Icon name="plus" size={10} color="#FFF" />
                <Text caption2 bold style={{ color: '#FFF', marginLeft: 4 }}>Add</Text>
              </TouchableOpacity>
            )}
          </View>

          {lead.followups && lead.followups.length > 0 ? (
            lead.followups.map((f, index) => (
              <View key={index} style={styles.followupCard}>
                <View style={styles.followupLine} />
                <View style={[styles.followupDot, { backgroundColor: index === 0 ? P.primary : P.border }]} />
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text subhead bold style={{ color: P.text }}>{f.response}</Text>
                    <Text caption2 style={{ color: P.subText }}>{f.followup_date || f.created_at?.split(' ')[0]}</Text>
                  </View>
                  {f.note ? <Text caption1 style={{ color: P.subText, marginTop: 4 }}>{f.note}</Text> : null}
                  {f.next_followup_date && (
                    <View style={styles.nextDateTag}>
                      <Icon name="calendar-check" size={10} color={P.accent} />
                      <Text caption2 bold style={{ color: P.accent, marginLeft: 5 }}>Next: {f.next_followup_date}</Text>
                    </View>
                  )}
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyBox}>
              <Text caption1 style={{ color: P.subText }}>No followups recorded yet.</Text>
            </View>
          )}
        </View>

        {/* Documents */}
        <View style={styles.section}>
          <Text headline bold style={styles.sectionTitle}>Attached Documents</Text>
          <View style={styles.docGrid}>
            {(() => {
              const allDocs = [];

              // 1. Quotation
              if (lead.quotation_pdf) {
                allDocs.push({
                  id: 'quote',
                  url: lead.quotation_pdf,
                  filename: 'Quotation.pdf',
                  date: lead.created_at,
                  isQuote: true
                });
              }

              // 2. Direct Documents
              if (lead.documents) {
                lead.documents.forEach(doc => allDocs.push(doc));
              }

              // 3. Followup Attachments
              if (lead.followups) {
                lead.followups.forEach(f => {
                  if (f.attachment) {
                    allDocs.push({
                      id: f.id,
                      url: `https://buildncraft.in/admin/${f.attachment}`,
                      filename: f.attachment.split('/').pop(),
                      date: f.created_at,
                      note: f.response
                    });
                  }
                });
              }

              if (allDocs.length > 0) {
                return allDocs.map((doc, index) => (
                  <TouchableOpacity
                    key={doc.id || index}
                    style={styles.docCard}
                    onPress={() => Linking.openURL(doc.url)}
                  >
                    <View style={styles.docIconWrap}>
                      <Icon
                        name={doc.filename?.toLowerCase().endsWith('.pdf') ? 'file-pdf' : 'image'}
                        size={24}
                        color={doc.filename?.toLowerCase().endsWith('.pdf') ? P.accent : P.info}
                      />
                    </View>
                    <View style={styles.docInfo}>
                      <Text overline bold style={{ color: P.text }} numberOfLines={1}>{doc.filename || 'Document'}</Text>
                      <Text overline style={{ color: P.subText }}>{doc.date?.split(' ')[0]}</Text>
                    </View>
                  </TouchableOpacity>
                ));
              }

              return (
                <View style={styles.emptyBox}>
                  <Text caption1 style={{ color: P.subText }}>No documents attached.</Text>
                </View>
              );
            })()}
          </View>
        </View>

        {/* Footer Actions */}
        {lead.status !== 'converted' && checkPerm('crm', 'edit') && (
          <View style={{ padding: 20 }}>
            <Button full onPress={() => setConvertModalVisible(true)} style={{ backgroundColor: P.success }}>
              Convert to Project
            </Button>
          </View>
        )}

      </ScrollView>

      {/* --- Modals --- */}

      {/* Edit Modal */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text title3 bold>Edit Lead Details</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}><Icon name="times" size={20} color={P.subText} /></TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <InputGroup label="Name" value={editData.name} onChange={t => setEditData({ ...editData, name: t })} />
              <InputGroup label="Phone" value={editData.phone} onChange={t => setEditData({ ...editData, phone: t })} keyboardType="phone-pad" />
              <InputGroup label="Email" value={editData.email} onChange={t => setEditData({ ...editData, email: t })} keyboardType="email-address" />
              <InputGroup label="Location" value={editData.location} onChange={t => setEditData({ ...editData, location: t })} />
              <InputGroup label="Land Area" value={editData.land_area} onChange={t => setEditData({ ...editData, land_area: t })} />
              <InputGroup label="Facing" value={editData.facing} onChange={t => setEditData({ ...editData, facing: t })} />
              <InputGroup label="Road Details" value={editData.road_details} onChange={t => setEditData({ ...editData, road_details: t })} />
              <InputGroup label="Requirement" value={editData.requirement} onChange={t => setEditData({ ...editData, requirement: t })} multiline />
              <Button full style={{ marginVertical: 20 }} onPress={handleUpdateLead}>Save Changes</Button>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Status Modal */}
      <Modal visible={statusModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text title3 bold>Update Lead Status</Text>
              <TouchableOpacity onPress={() => setStatusModalVisible(false)}><Icon name="times" size={20} color={P.subText} /></TouchableOpacity>
            </View>
            <StatusOption label="New" current={lead.status} onSelect={handleUpdateStatus} color={P.info} />
            <StatusOption label="Followup" current={lead.status} onSelect={handleUpdateStatus} color={P.warning} />
            <StatusOption label="Converted" current={lead.status} onSelect={handleUpdateStatus} color={P.success} />
            <StatusOption label="Fake" current={lead.status} onSelect={handleUpdateStatus} color={P.accent} />
            <StatusOption label="Not_Interested" current={lead.status} onSelect={handleUpdateStatus} color={P.subText} />
          </View>
        </View>
      </Modal>

      {/* Followup Modal */}
      <Modal visible={followupModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text title3 bold>Add Followup</Text>
              <TouchableOpacity onPress={() => setFollowupModalVisible(false)}><Icon name="times" size={20} color={P.subText} /></TouchableOpacity>
            </View>
            <InputGroup label="Response *" value={followupData.response} onChange={t => setFollowupData({ ...followupData, response: t })} placeholder="Client said..." />
            <InputGroup label="Note" value={followupData.note} onChange={t => setFollowupData({ ...followupData, note: t })} multiline />
            <InputGroup label="Next Contact Date (Optional)" value={followupData.next_followup_date} onChange={t => setFollowupData({ ...followupData, next_followup_date: t })} placeholder="YYYY-MM-DD" />
            <Button full style={{ marginTop: 20 }} onPress={handleAddFollowup}>Submit Followup</Button>
          </View>
        </View>
      </Modal>

      {/* Convert Modal */}
      <Modal visible={convertModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text title3 bold>Convert to Project</Text>
              <TouchableOpacity onPress={() => setConvertModalVisible(false)}><Icon name="times" size={20} color={P.subText} /></TouchableOpacity>
            </View>
            <InputGroup label="Project Name *" value={convertData.project_name} onChange={t => setConvertData({ ...convertData, project_name: t })} />
            <InputGroup label="Site Address *" value={convertData.project_address} onChange={t => setConvertData({ ...convertData, project_address: t })} multiline />
            <Text caption2 style={{ color: P.subText, marginVertical: 15 }}>Creating a project will also create a client account and a user login for the client.</Text>
            <Button full style={{ backgroundColor: P.success }} onPress={handleConvert}>Confirm Conversion</Button>
          </View>
        </View>
      </Modal>

    </AdminBaseScreen>
  );
};

// --- Sub-components ---

const DetailItem = ({ label, value, icon }) => (
  <View style={styles.gridItem}>
    <View style={styles.gridIcon}><Icon name={icon} size={14} color={P.primary} /></View>
    <View style={{ flex: 1 }}>
      <Text caption2 style={{ color: P.subText }}>{label}</Text>
      <Text body2 bold numberOfLines={1} style={{ color: P.text }}>{value}</Text>
    </View>
  </View>
);

const InputGroup = ({ label, value, onChange, ...rest }) => (
  <View style={styles.inputGroup}>
    <Text caption1 bold style={styles.inputLabel}>{label}</Text>
    <TextInput
      style={[styles.modalInput, rest.multiline && { height: 80, textAlignVertical: 'top' }]}
      value={value}
      onChangeText={onChange}
      placeholderTextColor="#94A3B8"
      {...rest}
    />
  </View>
);

const StatusOption = ({ label, current, onSelect, color }) => (
  <TouchableOpacity
    style={[styles.statusOption, current === label.toLowerCase() && { backgroundColor: color + '15', borderColor: color }]}
    onPress={() => onSelect(label.toLowerCase())}
  >
    <Text body2 bold style={{ color: current === label.toLowerCase() ? color : P.text }}>{label}</Text>
    {current === label.toLowerCase() && <Icon name="check-circle" size={16} color={color} />}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  headerCard: {
    backgroundColor: '#FFF',
    alignItems: 'center',
    paddingVertical: 35,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 20,
    position: 'relative'
  },
  editBtnTop: { position: 'absolute', right: 25, top: 25, padding: 5 },
  avatarLarge: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#E8F6F3', alignItems: 'center', justifyContent: 'center'
  },
  statusBadge: { paddingHorizontal: 15, paddingVertical: 6, borderRadius: 20, marginTop: 10 },
  actionRowHeader: { flexDirection: 'row', marginTop: 25 },
  headerActionBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#F8FAFC',
    alignItems: 'center', justifyContent: 'center', marginHorizontal: 10,
    borderWidth: 1, borderColor: '#E2E8F0'
  },
  section: { paddingHorizontal: 20, marginVertical: 15 },
  sectionTitle: { color: P.text, marginBottom: 15 },
  detailsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between',
    backgroundColor: '#FFF', borderRadius: 20, padding: 15, borderWidth: 1, borderColor: P.border
  },
  gridItem: { width: '48%', flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  gridIcon: {
    width: 32, height: 32, borderRadius: 10, backgroundColor: '#F1F5F9',
    alignItems: 'center', justifyContent: 'center', marginRight: 10
  },
  requirementBox: {
    backgroundColor: '#FAFBFC', padding: 15, borderRadius: 15, borderWidth: 1, borderColor: P.border
  },
  addSmallBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: P.primary,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 15
  },
  followupCard: {
    flexDirection: 'row', backgroundColor: '#FFF', padding: 15, borderRadius: 15,
    marginBottom: 12, borderWidth: 1, borderColor: P.border, paddingLeft: 25, position: 'relative'
  },
  followupLine: { position: 'absolute', left: 12, top: 0, bottom: 0, width: 1, backgroundColor: P.border },
  followupDot: { position: 'absolute', left: 8, top: 20, width: 9, height: 9, borderRadius: 5 },
  nextDateTag: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginTop: 8, alignSelf: 'flex-start'
  },
  emptyBox: {
    padding: 30, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FFF', borderRadius: 15, borderStyle: 'dashed', borderWidth: 1, borderColor: P.border
  },
  docGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  docCard: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: P.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 10
  },
  docIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10
  },
  docInfo: { flex: 1 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  inputGroup: { marginBottom: 15 },
  inputLabel: { color: P.text, marginBottom: 8, marginLeft: 2 },
  modalInput: {
    backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: P.border,
    borderRadius: 12, paddingHorizontal: 12, height: 50, color: P.text, fontSize: 14
  },
  statusOption: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 15, borderRadius: 15, borderWidth: 1, borderColor: P.border, marginBottom: 12
  }
});

export default LeadDetails;
