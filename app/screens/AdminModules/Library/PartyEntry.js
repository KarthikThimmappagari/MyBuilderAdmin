
import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Text, Icon, TextInput } from '@/components';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useNavigation, useRoute } from '@react-navigation/native';

const P = {
  bg: '#F5F7FA',
  primary: '#2C3E50',
  accent: '#E74C3C',
  text: '#2C3E50',
  subText: '#7F8C8D',
  border: '#E0E6ED',
  info: '#3498DB',
};

const PartyEntry = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { item } = route.params || {};
  const isEdit = !!item;

  const [loading, setLoading] = useState(false);
  const [fetchingTypes, setFetchingTypes] = useState(false);
  const [partyTypes, setPartyTypes] = useState([]);
  const [formData, setFormData] = useState({
    party_type_id: null
  });

  useEffect(() => {
    fetchPartyTypes();
    if (isEdit && item) {
      setFormData(item);
    }
  }, []);

  const fetchPartyTypes = async () => {
    setFetchingTypes(true);
    try {
      const response = await fetch('https://buildncraft.in/api/admin/parties.php?types=1');
      const result = await response.json();
      if (result && result.status && result.party_types) {
        setPartyTypes(result.party_types);
        if (!isEdit && result.party_types.length > 0) {
          setFormData(prev => ({ ...prev, party_type_id: result.party_types[0].id }));
        }
      } else {
        setPartyTypes([]);
      }
    } catch (error) {
      console.error(error);
      setPartyTypes([]);
    } finally {
      setFetchingTypes(false);
    }
  };

  const handleSave = async () => {
    if (!formData.party_name || !formData.phone || !formData.party_type_id) {
      return Alert.alert('Error', 'Name, Phone and Type are required');
    }

    setLoading(true);
    const BASE_URL = 'https://buildncraft.in/api/admin/parties.php';

    try {
      let response;
      if (isEdit) {
        response = await fetch(BASE_URL, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData, id: item.id })
        });
      } else {
        // POST uses multipart/form-data for files, but we'll start with text for simplicity
        // If files are needed, we'd use FormData()
        const fd = new FormData();
        Object.keys(formData).forEach(key => {
          fd.append(key, formData[key]);
        });

        response = await fetch(BASE_URL, {
          method: 'POST',
          body: fd
        });
      }

      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', result.message);
        navigation.goBack();
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Communication failed');
    } finally {
      setLoading(false);
    }
  };

  const renderField = (label, key, placeholder, keyboardType = 'default', required = false) => (
    <View style={styles.inputGroup}>
      <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>
        {label.toUpperCase()} {required && <Text style={{ color: P.accent }}>*</Text>}
      </Text>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        value={formData[key]?.toString()}
        onChangeText={(val) => setFormData({ ...formData, [key]: val })}
        keyboardType={keyboardType}
      />
    </View>
  );

  return (
    <AdminBaseScreen
      title={isEdit ? 'Edit Party' : 'Add New Party'}
      style={{ backgroundColor: P.bg }}
    >
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.card}>
            <Text caption1 bold style={{ color: P.subText, marginBottom: 12 }}>PARTY TYPE *</Text>
            <View style={{ marginBottom: 20, minHeight: 45, justifyContent: 'center' }}>
              {fetchingTypes ? (
                <ActivityIndicator color={P.info} size="small" style={{ alignSelf: 'flex-start', marginLeft: 10 }} />
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.typeRow}>
                  {(partyTypes || []).map(t => (
                    <TouchableOpacity
                      key={t.id}
                      style={[styles.typeBtn, formData.party_type_id == t.id && styles.typeBtnActive]}
                      onPress={() => setFormData({ ...formData, party_type_id: t.id })}
                    >
                      <Text caption2 bold={formData.party_type_id == t.id} style={{ color: formData.party_type_id == t.id ? '#FFF' : P.text }}>{t.name?.toUpperCase() || ''}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            {renderField('Party Name', 'party_name', 'Enter name...', 'default', true)}
            {renderField('Phone Number', 'phone', '10-digit mobile...', 'phone-pad', true)}
            {renderField('Email Address', 'email', 'e.g. info@company.com', 'email-address')}
            {renderField('Office Address', 'address', 'Full location details...', 'default')}
            {renderField('Party Code', 'party_code', 'Unique ID if any...')}

            <View style={styles.divider} />
            <Text subtitle2 bold style={{ color: P.text, marginBottom: 15 }}>Document Details</Text>

            {renderField('Aadhaar Number', 'aadhaar_number', '12-digit number...', 'numeric')}
            {renderField('PAN Number', 'pan_number', '10-character alphanumeric...', 'default')}

            <Text caption2 italic style={{ color: P.subText, marginTop: 10 }}>Note: Document file uploads are currently available on the web portal.</Text>
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, loading && { opacity: 0.7 }]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#FFF" /> : (
              <Text body1 bold style={{ color: '#FFF' }}>{isEdit ? 'UPDATE PARTY' : 'CREATE PARTY'}</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20 },
  card: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
  inputGroup: { marginBottom: 20 },
  input: { backgroundColor: '#F8FAFC', borderRadius: 12, borderWidth: 1, borderColor: P.border, paddingHorizontal: 15, height: 50, color: P.text },
  typeRow: { flexDirection: 'row', marginBottom: 20 },
  typeBtn: { paddingHorizontal: 20, paddingVertical: 10, alignItems: 'center', borderRadius: 10, borderWidth: 1, borderColor: P.border, marginRight: 8, backgroundColor: '#F8FAFC' },
  typeBtnActive: { backgroundColor: P.info, borderColor: P.info },
  saveBtn: { backgroundColor: P.primary, height: 55, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginTop: 30, marginBottom: 50, elevation: 5 },
  divider: { height: 1, backgroundColor: P.border, marginVertical: 20 }
});

export default PartyEntry;
