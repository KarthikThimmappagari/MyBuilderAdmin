import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { useTheme } from '@/config';
import { Button, Header, SafeAreaView, Icon, TextInput } from '@/components';
import Text from '@/components/Text';
import { BaseColor, BaseStyle } from '@/config';
import messages from '../NMessages/data/messages';
import { Linking } from 'react-native';

const ElevationsGallery = ({ navigation }) => {
  const { colors } = useTheme();
  const [elevations, setElevations] = useState([]);
  const [filteredElevations, setFilteredElevations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [companyPhone, setCompanyPhone] = useState(null);

  const { width: screenWidth } = Dimensions.get('window');
  const API_COMPANY_DETAILS = 'https://buildncraft.in/api/company_details.php';
  const message = "Hello, I need customised designs"
  // Filter options
  const filterOptions = [
    { value: 'all', label: 'All Elevations' },
    { value: '1', label: 'Single Floor' },
    { value: '2', label: 'Double Floor' },
    { value: 'modern', label: 'Modern' },
    { value: 'traditional', label: 'Traditional' },
    { value: 'luxury', label: 'Luxury' },
  ];

  // Fetch elevations data
  const fetchElevations = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await fetch('https://buildncraft.in/api/get_elevations.php', {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Elevations API Response:", data);

      if (data.status === 'success') {
        setElevations(data.data || []);
      } else {
        throw new Error(data.message || 'Failed to fetch elevations');
      }
    } catch (error) {
      console.error('Error fetching elevations:', error);
      Alert.alert(
        'Error',
        'Failed to load elevations. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };


  const fetchCompanyDetails = async () => {
    try {
      const resp = await fetch(API_COMPANY_DETAILS, { method: 'GET' });
      if (!resp.ok) throw new Error(`Network response ${resp.status}`);
      const json = await resp.json();
      const phoneRaw = json?.data?.company_phone || json?.company_phone || null;
      setCompanyPhone(phoneRaw);
    } catch (error) {
      console.warn('fetch company details error', error);
    }
  };

  useEffect(() => {
    fetchElevations();
    fetchCompanyDetails()
  }, []);

  // Filter and search elevations
  useEffect(() => {
    let filtered = elevations;

    // Apply category filter
    if (filter !== 'all') {
      filtered = filtered.filter(elevation => {
        if (filter === '1' || filter === '2') {
          return elevation.floors.toString() === filter;
        } else {
          return elevation.title.toLowerCase().includes(filter.toLowerCase()) ||
            elevation.description.toLowerCase().includes(filter.toLowerCase());
        }
      });
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(elevation =>
        elevation.title.toLowerCase().includes(query) ||
        elevation.description.toLowerCase().includes(query) ||
        elevation.builtup_area.toString().includes(query)
      );
    }

    setFilteredElevations(filtered);
  }, [elevations, filter, searchQuery]);

  const formatArea = (area) => {
    return new Intl.NumberFormat('en-IN').format(area);
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    // Handle relative paths
    if (imagePath.startsWith('uploads/')) {
      return `https://buildncraft.in/${imagePath}`;
    }
    return imagePath;
  };

  const handleElevationPress = (elevation) => {
    navigation.navigate('ElevationDetails', { elevation });
  };

  const handleUseElevation = (elevation) => {
    Alert.alert(
      'Use This Elevation',
      `Would you like to use "${elevation.title}" for your project?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Use Elevation',
          onPress: () => {
            navigation.navigate('MaterialCalculator', {
              elevationData: {
                length: elevation.length_ft,
                breadth: elevation.breadth_ft,
                floors: elevation.floors,
                builtup_area: elevation.builtup_area
              }
            });
          }
        }
      ]
    );
  };

  const openWhatsApp = async (rawPhone, message = '') => {
    console.log("rawPhone",);


    if (!rawPhone) {
      Alert.alert('Phone not available', 'Support phone number is not available or invalid.');
      return;
    }

    const encodedMessage = encodeURIComponent(message || '');
    const nativeUrl = `whatsapp://send?phone=${rawPhone}`;
    const waMeUrl = `https://wa.me/${rawPhone}${encodedMessage ? `?text=${encodedMessage}` : ''}`;
    const webApiUrl = `https://api.whatsapp.com/send?phone=${rawPhone}${encodedMessage ? `&text=${encodedMessage}` : ''}`;

    try {
      const canOpenNative = await Linking.canOpenURL('whatsapp://send');
      // console.log("canOpenNative", canOpenNative);

      if (nativeUrl) {
        await Linking.openURL(nativeUrl);
        return;
      }

      const canOpenWaMe = await Linking.canOpenURL(waMeUrl);
      if (waMeUrl) {
        await Linking.openURL(waMeUrl);
        return;
      }

      const canOpenWebApi = await Linking.canOpenURL(webApiUrl);
      if (webApiUrl) {
        await Linking.openURL(webApiUrl);
        return;
      }

      Alert.alert('Unable to open WhatsApp', 'Please install WhatsApp or try again later.');
    } catch (err) {
      console.warn('openWhatsApp error', err);
      Alert.alert('Error', 'Something went wrong while trying to open WhatsApp.');
    }
  };

  const renderElevationCard = (elevation, index) => {
    const imageUrl = getImageUrl(elevation.image_url);

    return (
      <View
        key={elevation.id}
        style={[
          styles.elevationCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            ...ThemeUtils.getShadow(colors)
          }
        ]}
      >
        {/* Elevation Image */}
        <TouchableOpacity onPress={() => handleElevationPress(elevation)}>
          <View style={styles.imageContainer}>
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                style={styles.elevationImage}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.imagePlaceholder, { backgroundColor: colors.surface }]}>
                <Icon name="image" size={40} color={colors.textSecondary} />
                <Text body2 style={[styles.placeholderText, { color: colors.textSecondary }]}>
                  No Image
                </Text>
              </View>
            )}

            {/* Favorite Button */}
            {/* <TouchableOpacity style={styles.favoriteButton}>
              <Icon name="heart" size={18} color={colors.textInverse} />
            </TouchableOpacity> */}

            {/* Floors Badge */}
            <View style={styles.floorsBadge}>
              <Text caption1 style={[styles.floorsText, { color: colors.textInverse }]}>
                {elevation.floors} {elevation.floors === 1 ? 'Floor' : 'Floors'}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Elevation Info */}
        <View style={styles.elevationInfo}>
          <Text title3 style={[styles.elevationTitle, { color: colors.text }]}>
            {elevation.title}
          </Text>

          <Text body2 style={[styles.elevationDescription, { color: colors.textSecondary }]}>
            {elevation.description}
          </Text>

          {/* Elevation Specifications */}
          <View style={styles.specsGrid}>
            <View style={styles.specItem}>
              <View style={styles.specIconContainer}>
                <Icon name="ruler-combined" size={16} color={colors.primary} />
              </View>
              <View>
                <Text caption1 style={[styles.specLabel, { color: colors.textSecondary }]}>
                  Plot Size
                </Text>
                <Text body2 style={[styles.specValue, { color: colors.text }]}>
                  {elevation.length_ft}×{elevation.breadth_ft} ft
                </Text>
              </View>
            </View>

            <View style={styles.specItem}>
              <View style={styles.specIconContainer}>
                <Icon name="expand" size={16} color={colors.primary} />
              </View>
              <View>
                <Text caption1 style={[styles.specLabel, { color: colors.textSecondary }]}>
                  Built-up Area
                </Text>
                <Text body2 style={[styles.specValue, { color: colors.text }]}>
                  {formatArea(elevation.builtup_area)} sq.ft
                </Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          {/* <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[
                styles.primaryButton,
                {
                  backgroundColor: colors.primary,
                  ...ThemeUtils.getShadow(colors)
                }
              ]}
              onPress={() => handleUseElevation(elevation)}
            >
              <Icon name="check-circle" size={16} color={colors.textInverse} />
              <Text body2 style={[styles.primaryButtonText, { color: colors.textInverse }]}>
                Use This Design
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.secondaryButton,
                {
                  borderColor: colors.border
                }
              ]}
              onPress={() => handleElevationPress(elevation)}
            >
              <Icon name="eye" size={16} color={colors.textSecondary} />
              <Text body2 style={[styles.secondaryButtonText, { color: colors.textSecondary }]}>
                View Details
              </Text>
            </TouchableOpacity>
          </View> */}
        </View>
      </View>
    );
  };

  const handleRefresh = () => {
    fetchElevations(true);
  };

  if (loading) {
    return (
      <SafeAreaView style={[BaseStyle.safeAreaView, { backgroundColor: colors.background }]} edges={['right', 'top', 'left']}>
        <Header
          title="Elevation Designs"
          renderLeft={() => (
            <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />
          )}
          onPressLeft={() => navigation.goBack()}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text body1 style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading elevation designs...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[BaseStyle.safeAreaView, { backgroundColor: colors.background }]} edges={['right', 'top', 'left']}>
      <Header
        title="Elevation Designs"
        renderLeft={() => (
          <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />
        )}
        onPressLeft={() => navigation.goBack()}
      // renderRight={() => (
      //   <View style={styles.headerRight}>
      //     <TouchableOpacity
      //       style={styles.viewModeButton}
      //       onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
      //     >
      //       <Icon
      //         name={viewMode === 'grid' ? 'th-list' : 'th-large'}
      //         size={18}
      //         color={colors.primary}
      //       />
      //     </TouchableOpacity>
      //     <TouchableOpacity onPress={handleRefresh} disabled={refreshing}>
      //       <Icon
      //         name="sync"
      //         size={18}
      //         color={refreshing ? colors.textSecondary : colors.primary}
      //       />
      //     </TouchableOpacity>
      //   </View>
      // )}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        {/* <View style={styles.heroSection}>
          <Text title1 style={[styles.heroTitle, { color: colors.text }]}>
            Elevation Designs
          </Text>
          <Text body1 style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
            Discover beautiful facade designs to enhance your home's exterior
          </Text>
        </View> */}

        {/* Search and Filter Section */}
        {/* <View style={styles.filterSection}>
          <TextInput
            style={[
              BaseStyle.textInput,
              styles.searchInput,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.text
              }
            ]}
            placeholder="Search elevations..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            icon={
              <Icon name="search" size={16} color={colors.textSecondary} />
            }
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterScroll}
            contentContainerStyle={styles.filterContainer}
          >
            {filterOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.filterButton,
                  {
                    backgroundColor: filter === option.value ? colors.primary : colors.surface,
                    borderColor: colors.border
                  }
                ]}
                onPress={() => setFilter(option.value)}
              >
                <Text
                  body2
                  style={[
                    styles.filterButtonText,
                    {
                      color: filter === option.value ? colors.textInverse : colors.text,
                      fontWeight: filter === option.value ? '600' : '500'
                    }
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View> */}

        {/* Results Summary */}
        <View style={styles.resultsSection}>
          <Text title3 style={[styles.resultsTitle, { color: colors.text }]}>
            {filter === 'all' ? 'All Elevations' : filterOptions.find(opt => opt.value === filter)?.label}
          </Text>
          <Text body2 style={[styles.resultsCount, { color: colors.textSecondary }]}>
            {filteredElevations.length} {filteredElevations.length === 1 ? 'design' : 'designs'} found
          </Text>
        </View>

        {/* Elevations Grid */}
        <View style={[
          styles.elevationsGrid,
          viewMode === 'list' && styles.listView
        ]}>
          {filteredElevations.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="building" size={48} color={colors.textSecondary} />
              <Text body1 style={[styles.emptyText, { color: colors.textSecondary }]}>
                No elevations found
              </Text>
              <Text caption1 style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                {searchQuery || filter !== 'all'
                  ? 'Try adjusting your search or filter criteria'
                  : 'No elevation designs available at the moment'
                }
              </Text>
            </View>
          ) : (
            filteredElevations.map((elevation, index) => renderElevationCard(elevation, index))
          )}
        </View>

        {/* Call to Action */}
        {filteredElevations.length > 0 && (
          <View style={[
            styles.ctaSection,
            { backgroundColor: colors.surface }
          ]}>
            <View style={styles.ctaContent}>
              <Icon name="lightbulb" size={32} color={colors.primary} />
              <View style={styles.ctaTextContainer}>
                <Text body1 style={[styles.ctaTitle, { color: colors.text }]}>
                  Need a Custom Elevation?
                </Text>
                <Text body2 style={[styles.ctaText, { color: colors.textSecondary }]}>
                  Our architects can create a unique elevation design tailored to your plot and preferences.
                </Text>
              </View>
            </View>
            <Button
              style={[styles.ctaButton, { backgroundColor: colors.accent }]}
              onPress={() => {
                console.log("companyPhone", companyPhone),

                  openWhatsApp(companyPhone, message)

              }

                // navigation.navigate('CustomElevation')
              }
            >
              <Text body1 style={{ color: colors.textInverse, fontWeight: '600' }}>
                Request Custom Design
              </Text>
            </Button>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  viewModeButton: {
    padding: 4,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  heroTitle: {
    marginBottom: 8,
    textAlign: 'center',
    fontWeight: '700',
  },
  heroSubtitle: {
    textAlign: 'center',
    lineHeight: 22,
  },
  filterSection: {
    marginBottom: 20,
  },
  searchInput: {
    height: 48,
    borderRadius: 12,
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  filterScroll: {
    marginHorizontal: -4,
  },
  filterContainer: {
    paddingHorizontal: 4,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    marginHorizontal: 4,
  },
  filterButtonText: {
    fontWeight: '600',
  },
  resultsSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultsTitle: {
    fontWeight: '700',
  },
  resultsCount: {
    fontWeight: '500',
  },
  elevationsGrid: {
    gap: 20,
  },
  listView: {
    // Add list view styles if needed
  },
  elevationCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  imageContainer: {
    position: 'relative',
    height: 220,
  },
  elevationImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    marginTop: 8,
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  floorsBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: '#ad262c',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  floorsText: {
    fontWeight: '600',
    fontSize: 12,
  },
  elevationInfo: {
    padding: 20,
  },
  elevationTitle: {
    fontWeight: '700',
    marginBottom: 8,
  },
  elevationDescription: {
    lineHeight: 20,
    marginBottom: 16,
  },
  specsGrid: {
    gap: 16,
    marginBottom: 20,
  },
  specItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  specIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(173, 38, 44, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  specLabel: {
    fontWeight: '500',
    marginBottom: 2,
  },
  specValue: {
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    flex: 2,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    fontWeight: '600',
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 16,
    marginBottom: 8,
    fontWeight: '600',
  },
  emptySubtext: {
    textAlign: 'center',
    lineHeight: 18,
  },
  ctaSection: {
    marginTop: 24,
    padding: 20,
    borderRadius: 16,
  },
  ctaContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 16,
  },
  ctaTextContainer: {
    flex: 1,
  },
  ctaTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  ctaText: {
    lineHeight: 20,
  },
  ctaButton: {
    borderRadius: 12,
    height: 48,
  },
});

// Theme utilities
const ThemeUtils = {
  getShadow: (colors) => ({
    shadowColor: colors.border || '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  }),
};

export default ElevationsGallery;