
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
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useNavigation, useRoute } from '@react-navigation/native';

const P = {
  bg: '#F5F7FA',
  surface: '#FFFFFF',
  primary: '#2C3E50',
  accent: '#E74C3C',
  text: '#2C3E50',
  subText: '#7F8C8D',
  border: '#E0E6ED',
  success: '#27AE60',
  info: '#3498DB',
};

const LibraryEntry = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { type, item } = route.params || {}; // type: materials, categories, units
  const isEdit = !!item;

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({});
  const [extraData, setExtraData] = useState({ categories: [], units: [] });

  const BASE_URL = 'https://buildncraft.in/api/admin/';

  useEffect(() => {
    if (isEdit) {
      setFormData(item);
    }
    if (type === 'materials') {
      fetchHelpers();
    }
  }, []);

  const fetchHelpers = async () => {
    try {
      const [catRes, unitRes] = await Promise.all([
        fetch(`${BASE_URL}material_categories.php`),
        fetch(`${BASE_URL}units.php`)
      ]);
      const cats = await catRes.json();
      const units = await unitRes.json();
      setExtraData({
        categories: cats.categories || [],
        units: units.units || []
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleSave = async () => {
    let api = '';
    let method = isEdit ? 'PUT' : 'POST';
    let body = { ...formData };

    if (type === 'materials') {
      api = 'material_library.php';
      if (!body.material_name || !body.unit || !body.category_id) {
        return Alert.alert('Error', 'Please fill required fields');
      }
    } else if (type === 'categories') {
      api = 'material_categories.php';
      if (!body.material_category_name) return Alert.alert('Error', 'Name is required');
    } else if (type === 'units') {
      api = 'units.php';
      if (!body.unit_name) return Alert.alert('Error', 'Name is required');
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}${api}${isEdit && type !== 'materials' && type !== 'categories' && type !== 'units' ? '?id=' + item.id : ''}`, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isEdit ? { ...body, id: item.id } : body)
      });
      const result = await response.json();
      if (result.status) {
        Alert.alert('Success', result.message || 'Entry saved');
        navigation.goBack();
      } else {
        Alert.alert('Error', result.message || 'Action failed');
      }
    } catch (error) {
      Alert.alert('Error', 'Network request failed');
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
      title={isEdit ? `Edit ${type.slice(0, -1)}` : `New ${type.slice(0, -1)}`}
      style={{ backgroundColor: P.bg }}
    >
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.card}>
            {type === 'categories' && renderField('Category Name', 'material_category_name', 'Enter category name...', 'default', true)}
            {type === 'units' && renderField('Unit Name', 'unit_name', 'e.g. Sq.Ft, Bag, Nos...', 'default', true)}

            {type === 'materials' && (
              <>
                {renderField('Material Name', 'material_name', 'Enter material name...', 'default', true)}

                <Text caption1 bold style={{ color: P.subText, marginBottom: 8, marginTop: 15 }}>UNIT *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ marginBottom: 15 }}>
                  {(extraData.units || []).map((u) => (
                    <TouchableOpacity
                      key={u.id}
                      style={[styles.chip, formData.unit === u.unit_name && styles.chipActive]}
                      onPress={() => setFormData({ ...formData, unit: u.unit_name })}
                    >
                      <Text caption2 bold={formData.unit === u.unit_name} style={{ color: formData.unit === u.unit_name ? '#FFF' : P.text }}>{u.unit_name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <Text caption1 bold style={{ color: P.subText, marginBottom: 8 }}>CATEGORY *</Text>
                <View style={styles.pickerContainer}>
                  {(extraData.categories || []).map((c) => (
                    <TouchableOpacity
                      key={c.id}
                      style={[styles.catItem, formData.category_id === c.id && styles.catItemActive]}
                      onPress={() => setFormData({ ...formData, category_id: c.id })}
                    >
                      <Text body2 bold={formData.category_id === c.id} style={{ color: formData.category_id === c.id ? '#FFF' : P.text }}>{c.material_category_name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {renderField('GST %', 'gst', 'e.g. 18', 'numeric')}
                {renderField('HSN/SAC Code', 'hsn_sac', 'Enter HSN code...')}
                {renderField('Specifications', 'specifications', 'Add technical details...', 'default')}
              </>
            )}
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, loading && { opacity: 0.7 }]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#FFF" /> : (
              <Text body1 bold style={{ color: '#FFF' }}>{isEdit ? 'UPDATE ENTRY' : 'SAVE ENTRY'}</Text>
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
  saveBtn: { backgroundColor: P.primary, height: 55, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginTop: 30, elevation: 5 },
  chip: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10, backgroundColor: '#F1F5F9', marginRight: 8, borderWidth: 1, borderColor: P.border },
  chipActive: { backgroundColor: P.info, borderColor: P.info },
  pickerContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 15 },
  catItem: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: P.border, marginRight: 8, marginBottom: 8 },
  catItemActive: { backgroundColor: P.primary, borderColor: P.primary },
});

export default LibraryEntry;
