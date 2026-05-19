import React from 'react';
import {
  View,
  // Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '@/components/Header/Header';
import { Icon } from '@/components';
import { BaseColor, useTheme } from '@/config';
import Text from '@/components/Text';


const EMore = ({ navigation }) => {
  const tools = [
    { title: 'Blogs & Articles', icon: 'newspaper', color: '#ff6b6b' },
    { title: 'Material Estimator', icon: 'cube', color: '#845ef7' },
    { title: 'Cost Estimator', icon: 'calculator', color: '#339af0' },
    // { title: 'Designs', icon: 'drafting-compass', color: '#fcc419' },
    { title: 'Elevations', icon: 'home', color: '#f06595' },

  ];
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  // const { navigation } = props;

  const renderTool = (item) => (
    <TouchableOpacity key={item.title} style={styles.card} onPress={() => onSelect(item)} >
      <View style={[styles.iconWrapper, { backgroundColor: item.color + '20' }]}>
        <Icon name={item.icon} size={22} color={item.color} solid />
      </View>
      <Text style={styles.cardTitle}>{item.title}</Text>
    </TouchableOpacity>
  );
  const onSelect = (item) => {

    console.log("item", item);

    switch (item.title) {
      case 'Blogs & Articles':
        navigation.navigate('BlogsScreen')
        break
      case 'Material Estimator':
        navigation.navigate('MaterialEstimator')
        break
      case 'Cost Estimator':
        navigation.navigate('EstimationInputScreen')
        break
      case 'Designs':
        navigation.navigate('DesignsGallery')
        break
      case 'Elevations':

        navigation.navigate('ElevationsGallery')
        break
    }
    // 
  }

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]} edges={['left', 'right', 'bottom']}>
      <Header
        title="More"
        renderLeft={() => (
          <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />
        )}
        onPressLeft={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        <Text body1 style={styles.sectionTitle}>Tools</Text>
        <View style={styles.cardContainer}>
          {tools.map((item) => renderTool(item))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    // fontSize: 20,
    fontWeight: '700',
    color: '#222',
    marginBottom: 12,
  },
  cardContainer: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#eee',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
});

export default EMore;
