import React, { useEffect, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, FlatList, Modal, ScrollView, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { BaseStyle, useTheme } from '@/config';
import { Text, Icon } from '@/components';
import { RoleActions } from '@/actions';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';

const RolesAndAccess = (props) => {
  const { navigation } = props;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const dispatch = useDispatch();

  const { roles, permissions, loading, error } = useSelector((state) => state.role);
  console.log("permissions", permissions);

  const [selectedRole, setSelectedRole] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedPermissions, setEditedPermissions] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [permissionLoading, setPermissionLoading] = useState(false);

  useEffect(() => {
    dispatch(RoleActions.getRoles());
  }, [dispatch]);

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
  };

  const handleRoleClick = async (role) => {
    setSelectedRole(role);
    setModalVisible(true);
    setPermissionLoading(true);
    setIsEditing(false); // Reset edit mode

    await dispatch(RoleActions.getPermissions(role.id));
    setPermissionLoading(false);
  };

  const startEditing = () => {
    const rolePermissions = permissions[selectedRole.id];
    if (rolePermissions) {
      setEditedPermissions(JSON.parse(JSON.stringify(rolePermissions))); // Deep copy
      setIsEditing(true);
    }
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditedPermissions(null);
  };

  const toggleModulePermission = (moduleKey, action) => {
    setEditedPermissions(prev => {
      const updatedModules = { ...prev.module_permissions };
      if (!updatedModules[moduleKey]) {
        updatedModules[moduleKey] = { view: false, add: false, edit: false, delete: false };
      }

      updatedModules[moduleKey] = {
        ...updatedModules[moduleKey],
        [action]: !updatedModules[moduleKey][action]
      };

      return { ...prev, module_permissions: updatedModules };
    });
  };

  const handleSavePermissions = async () => {
    setSaveLoading(true);

    // 2. Convert module_permissions booleans to 1/0
    const modulesPayload = {};
    if (editedPermissions.module_permissions) {
      Object.keys(editedPermissions.module_permissions).forEach(key => {
        const mod = editedPermissions.module_permissions[key];
        modulesPayload[key] = {
          view: mod.view ? 1 : 0,
          add: mod.add ? 1 : 0,
          edit: mod.edit ? 1 : 0,
          delete: mod.delete ? 1 : 0
        };
      });
    }

    const payload = {
      role_id: selectedRole.id,
      module_permissions: modulesPayload
    };

    try {
      const response = await fetch('https://buildncraft.in/api/admin/update_permissions.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (data.status || data.success) {
        // Success
        setIsEditing(false);
        // Refresh permissions
        dispatch(RoleActions.getPermissions(selectedRole.id));
      } else {
        alert('Failed to update permissions');
      }
    } catch (e) {
      console.error(e);
      alert('Network error updating permissions');
    } finally {
      setSaveLoading(false);
    }
  };

  const renderRoleItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.roleCard, { backgroundColor: P.card, borderColor: P.border }]}
      onPress={() => handleRoleClick(item)}
      activeOpacity={0.7}
    >
      <View style={[styles.roleIcon, { backgroundColor: P.infoBg }]}>
        <Icon name="user-shield" size={20} color={P.info} />
      </View>
      <View style={styles.roleInfo}>
        <Text title3 bold style={{ color: P.text }}>{item.name}</Text>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'active' ? P.successBg : '#F2F2F2' }]}>
          <Text caption2 style={{ color: item.status === 'active' ? P.success : '#999', textTransform: 'uppercase', fontWeight: 'bold' }}>
            {item.status}
          </Text>
        </View>
      </View>
      <Icon name="chevron-right" size={14} color={P.secondaryText} />
    </TouchableOpacity>
  );

  const renderPermissionsModal = () => {
    const rolePermissions = isEditing ? editedPermissions : (selectedRole ? permissions[selectedRole.id] : null);

    // rolePermissions has structure: { modules: { Category: { key: label } }, module_permissions: { key: { view, add... } } }

    return (
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: P.card }]}>
            <View style={[styles.modalHeader, { borderColor: P.border }]}>
              <View>
                <Text headline bold style={{ color: P.text }}>{selectedRole?.name}</Text>
                <Text caption1 style={{ color: P.secondaryText }}>{isEditing ? 'Editing Permissions' : 'Permissions & Access Control'}</Text>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {!isEditing ? (
                  <TouchableOpacity onPress={startEditing} style={[styles.actionButton, { backgroundColor: P.infoBg }]}>
                    <Icon name="pen" size={14} color={P.info} />
                    <Text caption2 semibold style={{ color: P.info, marginLeft: 4 }}>Edit</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={{ flexDirection: 'row' }}>
                    <TouchableOpacity onPress={handleSavePermissions} style={[styles.actionButton, { backgroundColor: P.successBg, marginRight: 8 }]}>
                      {saveLoading ? <ActivityIndicator size="small" color={P.success} /> : (
                        <>
                          <Icon name="check" size={14} color={P.success} />
                          <Text caption2 semibold style={{ color: P.success, marginLeft: 4 }}>Save</Text>
                        </>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity onPress={cancelEditing} style={[styles.actionButton, { backgroundColor: '#f2f2f2' }]}>
                      <Icon name="times" size={14} color="#666" />
                      <Text caption2 semibold style={{ color: '#666', marginLeft: 4 }}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <TouchableOpacity onPress={() => setModalVisible(false)} style={[styles.closeButton, { marginLeft: 10 }]}>
                  <Icon name="times" size={18} color={P.secondaryText} />
                </TouchableOpacity>
              </View>
            </View>

            {permissionLoading ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={P.primary} />
                <Text body2 style={{ color: P.secondaryText, marginTop: 10 }}>Loading permissions...</Text>
              </View>
            ) : rolePermissions ? (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScroll}>

                {rolePermissions?.modules && Object.entries(rolePermissions.modules).map(([category, categoryModules]) => (
                  <View key={category} style={styles.sectionContainer}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                      <Icon name={category === 'Sidebar' ? 'bars' : category === 'Project Tabs' ? 'project-diagram' : 'cog'} size={16} color={P.primary} style={{ marginRight: 8 }} />
                      <Text title3 bold style={{ color: P.primary }}>{category}</Text>
                    </View>

                    <View style={styles.tableHeader}>
                      <Text caption1 bold style={{ flex: 2, color: P.secondaryText }}>MODULE</Text>
                      <View style={styles.permHeader}><Text caption2 bold style={{ color: P.secondaryText }}>VIEW</Text></View>
                      <View style={styles.permHeader}><Text caption2 bold style={{ color: P.secondaryText }}>ADD</Text></View>
                      <View style={styles.permHeader}><Text caption2 bold style={{ color: P.secondaryText }}>EDIT</Text></View>
                      <View style={styles.permHeader}><Text caption2 bold style={{ color: P.secondaryText }}>DEL</Text></View>
                    </View>

                    {Object.entries(categoryModules).map(([key, label]) => {
                      const perms = rolePermissions.module_permissions?.[key] || { view: false, add: false, edit: false, delete: false };
                      return (
                        <View key={key} style={[styles.tableRow, { borderBottomColor: P.border }]}>
                          <Text caption1 semibold style={{ flex: 2, color: P.text }}>{label}</Text>

                          {['view', 'add', 'edit', 'delete'].map(action => (
                            <TouchableOpacity
                              key={action}
                              style={styles.permCell}
                              disabled={!isEditing}
                              onPress={() => toggleModulePermission(key, action)}
                            >
                              <Icon
                                name={perms[action] ? "check-square" : (isEditing ? "square" : "times")}
                                size={16}
                                color={perms[action] ? P.success : (isEditing ? P.secondaryText : "#ddd")}
                                solid={perms[action]}
                              />
                            </TouchableOpacity>
                          ))}
                        </View>
                      );
                    })}
                  </View>
                ))}

              </ScrollView>
            ) : (
              <View style={styles.loaderContainer}>
                <Text body2 style={{ color: P.secondaryText }}>No permission data found.</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <AdminBaseScreen
      title="Roles & Access"
      renderRight={() => null}
      style={{ backgroundColor: P.bg }}
    >
      <View style={styles.container}>
        <Text body1 style={{ color: P.secondaryText, marginBottom: 20 }}>
          Manage user roles and their access permissions across the application.
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color={P.primary} style={{ marginTop: 50 }} />
        ) : (
          <FlatList
            data={roles}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderRoleItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
      {renderPermissionsModal()}
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  listContent: {
    paddingBottom: 40,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  roleIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  roleInfo: {
    flex: 1,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    height: '80%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    borderBottomWidth: 1,
    paddingBottom: 15,
  },
  closeButton: {
    padding: 5,
    backgroundColor: '#F5F7FA',
    borderRadius: 20,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalScroll: {
    paddingBottom: 40,
  },
  sectionContainer: {
    marginBottom: 25,
  },
  permissionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
  },
  permissionTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    margin: 5,
  },
  emptyState: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E6ED',
    marginBottom: 5,
    alignItems: 'center'
  },
  permHeader: {
    flex: 1,
    alignItems: 'center'
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1
  },
  permCell: {
    flex: 1,
    alignItems: 'center'
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
  }
});

export default RolesAndAccess;
