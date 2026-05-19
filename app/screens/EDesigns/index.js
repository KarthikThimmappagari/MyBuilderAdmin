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

const DesignsGallery = ({ navigation }) => {
  const { colors } = useTheme();
  const [designs, setDesigns] = useState([]);
  const [filteredDesigns, setFilteredDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedDesign, setSelectedDesign] = useState(null);

  const { width: screenWidth } = Dimensions.get('window');

  // Filter options
  const filterOptions = [
    { value: 'all', label: 'All Designs' },
    { value: '1', label: 'Single Floor' },
    { value: '2', label: 'Double Floor' },
    { value: 'modern', label: 'Modern' },
    { value: 'traditional', label: 'Traditional' },
    { value: 'luxury', label: 'Luxury' },
  ];

  // Fetch designs data
  const fetchDesigns = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await fetch('https://buildncraft.in/api/get_designs.php', {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Designs API Response:--", data);

      if (data.status === 'success') {
        setDesigns(data.data || []);
      } else {
        throw new Error(data.message || 'Failed to fetch designs');
      }
    } catch (error) {
      console.error('Error fetching designs:', error);
      Alert.alert(
        'Error',
        'Failed to load designs. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDesigns();
  }, []);

  // Filter and search designs
  useEffect(() => {
    let filtered = designs;

    // Apply category filter
    if (filter !== 'all') {
      filtered = filtered.filter(design => {
        if (filter === '1' || filter === '2') {
          return design.floors.toString() === filter;
        } else {
          return design.title.toLowerCase().includes(filter.toLowerCase()) ||
            design.description.toLowerCase().includes(filter.toLowerCase());
        }
      });
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(design =>
        design.title.toLowerCase().includes(query) ||
        design.description.toLowerCase().includes(query) ||
        design.builtup_area.toString().includes(query)
      );
    }

    setFilteredDesigns(filtered);
  }, [designs, filter, searchQuery]);

  const formatArea = (area) => {
    return new Intl.NumberFormat('en-IN').format(area);
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    // Handle relative paths
    if (imagePath.startsWith('uploads/')) {
      return `https://buildncraft.in/${imagePath}`;

    }
  };

  const handleDesignPress = (design) => {
    setSelectedDesign(design);
    // Navigate to design details or show modal
    navigation.navigate('DesignDetails', { design });
  };

  const handleUseDesign = (design) => {
    Alert.alert(
      'Use This Design',
      `Would you like to use "${design.title}" for your project?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Use Design',
          onPress: () => {
            navigation.navigate('MaterialCalculator', {
              designData: {
                length: design.length_ft,
                breadth: design.breadth_ft,
                floors: design.floors,
                builtup_area: design.builtup_area
              }
            });
          }
        }
      ]
    );
  };

  const renderDesignCard = (design, index) => {
    const imageUrl = getImageUrl(design.image_url);
    console.log("imageUrl", imageUrl);

    return (
      <View
        key={design.id}
        style={[
          styles.designCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            ...ThemeUtils.getShadow(colors)
          }
        ]}
      >
        {/* Design Image */}
        <TouchableOpacity onPress={() => handleDesignPress(design)}>
          <View style={styles.imageContainer}>
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                style={styles.designImage}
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
            <TouchableOpacity style={styles.favoriteButton}>
              <Icon name="heart" size={18} color={colors.textInverse} />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        {/* Design Info */}
        <View style={styles.designInfo}>
          <View style={styles.designHeader}>
            <Text title3 style={[styles.designTitle, { color: colors.text }]}>
              {design.title}
            </Text>
            <View style={styles.floorsBadge}>
              <Text caption1 style={[styles.floorsText, { color: colors.textInverse }]}>
                {design.floors} {design.floors === 1 ? 'Floor' : 'Floors'}
              </Text>
            </View>
          </View>

          <Text body2 style={[styles.designDescription, { color: colors.textSecondary }]}>
            {design.description}
          </Text>

          {/* Design Specifications */}
          <View style={styles.specsContainer}>
            <View style={styles.specItem}>
              <Icon name="ruler" size={14} color={colors.textSecondary} />
              <Text caption1 style={[styles.specLabel, { color: colors.textSecondary }]}>
                Plot: {design.length_ft}×{design.breadth_ft} ft
              </Text>
            </View>
            <View style={styles.specItem}>
              <Icon name="building" size={14} color={colors.textSecondary} />
              <Text caption1 style={[styles.specLabel, { color: colors.textSecondary }]}>
                Area: {formatArea(design.builtup_area)} sq.ft
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[
                styles.primaryButton,
                {
                  backgroundColor: colors.primary,
                  ...ThemeUtils.getShadow(colors)
                }
              ]}
              onPress={() => handleUseDesign(design)}
            >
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
              onPress={() => handleDesignPress(design)}
            >
              <Text body2 style={[styles.secondaryButtonText, { color: colors.textSecondary }]}>
                View Details
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const handleRefresh = () => {
    fetchDesigns(true);
  };

  if (loading) {
    return (
      <SafeAreaView style={[BaseStyle.safeAreaView, { backgroundColor: colors.background }]} edges={['right', 'top', 'left']}>
        <Header
          title="Design Gallery"
          renderLeft={() => (
            <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />
          )}
          onPressLeft={() => navigation.goBack()}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text body1 style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading designs...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[BaseStyle.safeAreaView, { backgroundColor: colors.background }]} edges={['right', 'top', 'left']}>
      <Header
        title="Design Gallery"
        renderLeft={() => (
          <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />
        )}
        onPressLeft={() => navigation.goBack()}
        renderRight={() => (
          <TouchableOpacity onPress={handleRefresh} disabled={refreshing}>
            <Icon
              name="sync"
              size={18}
              color={refreshing ? colors.textSecondary : colors.primary}
            />
          </TouchableOpacity>
        )}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        {/* <View style={styles.heroSection}>
          <Text title1 style={[styles.heroTitle, { color: colors.text }]}>
            Explore Our Designs
          </Text>
          <Text body1 style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
            Discover beautiful home designs tailored to your needs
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
            placeholder="Search designs..."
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
            {filter === 'all' ? 'All Designs' : filterOptions.find(opt => opt.value === filter)?.label}
          </Text>
          <Text body2 style={[styles.resultsCount, { color: colors.textSecondary }]}>
            {filteredDesigns.length} {filteredDesigns.length === 1 ? 'design' : 'designs'} found
          </Text>
        </View>

        {/* Designs Grid */}
        <View style={styles.designsGrid}>
          {filteredDesigns.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="home" size={48} color={colors.textSecondary} />
              <Text body1 style={[styles.emptyText, { color: colors.textSecondary }]}>
                No designs found
              </Text>
              <Text caption1 style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                {searchQuery || filter !== 'all'
                  ? 'Try adjusting your search or filter criteria'
                  : 'No designs available at the moment'
                }
              </Text>
            </View>
          ) : (
            filteredDesigns.map((design, index) => renderDesignCard(design, index))
          )}
        </View>

        {/* Call to Action */}
        {/* {filteredDesigns.length > 0 && (
          <View style={styles.ctaSection}>
            <Text body1 style={[styles.ctaText, { color: colors.textSecondary }]}>
              Can't find what you're looking for?
            </Text>
            <Button
              style={[styles.ctaButton, { backgroundColor: colors.accent }]}
              onPress={() => navigation.navigate('CustomDesign')}
            >
              <Text body1 style={{ color: colors.textInverse, fontWeight: '600' }}>
                Request Custom Design
              </Text>
            </Button>
          </View>
        )} */}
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
  designsGrid: {
    gap: 16,
  },
  designCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  imageContainer: {
    position: 'relative',
    height: 200,
  },
  designImage: {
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
  designInfo: {
    padding: 16,
  },
  designHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  designTitle: {
    flex: 1,
    fontWeight: '700',
    marginRight: 8,
  },
  floorsBadge: {
    backgroundColor: '#ad262c',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  floorsText: {
    fontWeight: '600',
    fontSize: 12,
  },
  designDescription: {
    lineHeight: 20,
    marginBottom: 12,
  },
  specsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  specItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  specLabel: {
    fontWeight: '500',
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
    alignItems: 'center',
    marginTop: 24,
    padding: 20,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  ctaText: {
    marginBottom: 12,
    textAlign: 'center',
  },
  ctaButton: {
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 24,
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

export default DesignsGallery;