import React from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useTheme } from '@/config';
import { Button, Header, SafeAreaView, Icon } from '@/components';
import Text from '@/components/Text';
import { BaseColor, BaseStyle } from '@/config';

const EstimationResults = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { result } = route.params || {};

  // Category color mapping based on theme
  const getCategoryColor = (categoryIndex) => {
    const colorPalette = [
      colors.primary,
      colors.primary,
      colors.info,
      colors.success,
      colors.warning,
      colors.error,
    ];
    return colorPalette[categoryIndex % colorPalette.length];
  };

  // If no result data, show empty state
  // if (!result || !result.categories) {
  //   return (
  //     <SafeAreaView style={[BaseStyle.safeAreaView, { backgroundColor: colors.background }]} edges={['right', 'top', 'left']}>
  //       <Header
  //         title="Estimation Results"
  //         renderLeft={() => (
  //           <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />
  //         )}
  //         onPressLeft={() => navigation.goBack()}
  //       />
  //       <View style={styles.emptyContainer}>
  //         <Text title1 style={[styles.emptyText, { color: colors.text }]}>
  //           No Data Available
  //         </Text>
  //         <Text body1 style={[styles.emptySubtext, { color: colors.textSecondary }]}>
  //           Please go back and calculate your material estimation first.
  //         </Text>
  //         <Button
  //           style={[styles.backButton, { backgroundColor: colors.primary }]}
  //           onPress={() => navigation.goBack()}
  //         >
  //           <Text body1 style={{ color: colors.textInverse, fontWeight: '600' }}>
  //             Back to Calculator
  //           </Text>
  //         </Button>
  //       </View>
  //     </SafeAreaView>
  //   );
  // }

  const renderMaterialItem = (material, index, categoryColor) => {
    // Handle split quantities
    if (material.qty_parts && Array.isArray(material.qty_parts)) {
      return material.qty_parts.map((qty, partIndex) => (
        <View key={`${material.name}-${partIndex}`} style={styles.materialRow}>
          <View style={styles.materialInfo}>
            <View style={[styles.materialDot, { backgroundColor: categoryColor }]} />
            <Text body1 style={[styles.materialName, { color: colors.text }]}>
              {material.name}
            </Text>
          </View>
          <Text body1 style={[styles.materialQty, { color: colors.text, fontWeight: '600' }]}>
            {qty} {material.unit}
          </Text>
        </View>
      ));
    }

    // Handle single quantity
    return (
      <View key={`${material.name}-${index}`} style={styles.materialRow}>
        <View style={styles.materialInfo}>
          <View style={[styles.materialDot, { backgroundColor: categoryColor }]} />
          <Text body1 style={[styles.materialName, { color: colors.text }]}>
            {material.name}
          </Text>
        </View>
        <Text body1 style={[styles.materialQty, { color: colors.text, fontWeight: '600' }]}>
          {material.qty} {material.unit}
        </Text>
      </View>
    );
  };

  const renderCategory = (category, index) => {
    // Skip categories with all zero quantities
    const hasData = category.materials.some(material => {
      if (material.qty_parts) {
        return material.qty_parts.some(qty => qty > 0);
      }
      return material.qty > 0;
    });

    if (!hasData) return null;

    const categoryColor = getCategoryColor(index);

    return (
      <View
        key={category.category}
        style={[
          styles.categorySection,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            // ...ThemeUtils.getShadow(colors)
          }
        ]}
      >
        {/* Category Header with Accent Color */}
        <View style={[styles.categoryHeader, { borderLeftColor: categoryColor }]}>
          <Text title3 style={[styles.categoryTitle, { color: colors.text }]}>
            {category.category}
          </Text>
        </View>

        <View style={styles.materialsContainer}>
          {category.materials.map((material, materialIndex) =>
            renderMaterialItem(material, materialIndex, categoryColor)
          )}
        </View>

        {/* Add divider except for last item */}
        {index < result.categories.length - 1 && (
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[BaseStyle.safeAreaView, { backgroundColor: colors.background }]} edges={['right', 'top', 'left']}>
      <Header
        title="Material Estimation"
        renderLeft={() => (
          <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />
        )}
        onPressLeft={() => navigation.goBack()}
      // renderRight={() => (
      //   <TouchableOpacity onPress={() => navigation.goBack()}>
      //     <Text body1 style={[styles.editButton, { color: colors.primary }]}>
      //       Edit details
      //     </Text>
      //   </TouchableOpacity>
      // )}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
        {/* <View style={styles.headerSection}>
          <Text title1 style={[styles.mainTitle, { color: colors.text }]}>
            Your Estimate Material
          </Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text body1 style={[styles.editLink, { color: colors.primary, fontWeight: '600' }]}>
              Edit details
            </Text>
          </TouchableOpacity>
        </View> */}

        {/* Input Summary */}
        <View style={[
          styles.summarySection,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            // ...ThemeUtils.getShadow(colors)
          }
        ]}>
          <Text title3 style={[styles.summaryTitle, { color: colors.text }]}>
            Project Summary
          </Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text body1 bold style={[styles.summaryLabel, { color: colors.primary }]}>
                Plot Area
              </Text>
              <Text body1 style={[styles.summaryValue, { color: colors.text, }]}>
                {result.derived?.plot_area_sqft || 0} sq.ft
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text body1 bold style={[styles.summaryLabel, { color: colors.primary }]}>
                Built-up Area
              </Text>
              <Text body1 style={[styles.summaryValue, { color: colors.text, }]}>
                {result.derived?.total_builtup_sqft || 0} sq.ft
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text body1 bold style={[styles.summaryLabel, { color: colors.primary }]}>
                Floors
              </Text>
              <Text body1 style={[styles.summaryValue, { color: colors.text, }]}>
                {result.inputs?.floors || 1}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text body1 bold style={[styles.summaryLabel, { color: colors.primary }]}>
                Sump Type
              </Text>
              <Text body1 style={[styles.summaryValue, { color: colors.text, }]}>
                {result.inputs?.sump_type || 'RCC'}
              </Text>
            </View>
          </View>
        </View>

        {/* Categories */}
        <View style={styles.categoriesContainer}>
          {result.categories.map((category, index) => renderCategory(category, index))}
        </View>

        {/* Action Buttons */}
        {/* <View style={styles.actionsContainer}>
          <Button
            full
            style={[styles.saveButton, { backgroundColor: colors.primary }]}
            onPress={() => {
              Alert.alert('Success', 'Estimation saved successfully!');
            }}
          >
            <Text body1 style={{ color: colors.textInverse, fontWeight: '600' }}>
              Save Estimation
            </Text>
          </Button>

          <TouchableOpacity
            style={[styles.shareButton, { borderColor: colors.primary }]}
            onPress={() => {
              Alert.alert('Share', 'Share your material estimation');
            }}
          >
            <Icon name="share-alt" size={16} color={colors.primary} />
            <Text body1 style={[styles.shareText, { color: colors.primary, fontWeight: '600' }]}>
              Share Results
            </Text>
          </TouchableOpacity>
        </View> */}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    marginBottom: 12,
    textAlign: 'center',
  },
  emptySubtext: {
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  backButton: {
    borderRadius: 12,
    height: 50,
    paddingHorizontal: 32,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  mainTitle: {
    marginBottom: 12,
    textAlign: 'center',
    fontWeight: '700',
  },
  editLink: {
    fontWeight: '600',
  },
  editButton: {
    fontWeight: '600',
  },
  summarySection: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 1,
  },
  summaryTitle: {
    marginBottom: 16,
    fontWeight: '700',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryItem: {
    width: '48%',
    marginBottom: 16,
  },
  summaryLabel: {
    marginBottom: 6,
    // fontWeight: '500',
  },
  summaryValue: {
    fontWeight: '600',
  },
  categoriesContainer: {
    marginBottom: 24,
  },
  categorySection: {
    padding: 0,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  categoryHeader: {
    padding: 20,
    borderLeftWidth: 4,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  categoryTitle: {
    fontWeight: '700',
    lineHeight: 24,
  },
  materialsContainer: {
    padding: 20,
    paddingTop: 16,
  },
  materialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 4,
  },
  materialInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  materialDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  materialName: {
    flex: 1,
    fontWeight: '500',
  },
  materialQty: {
    marginLeft: 8,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginHorizontal: 20,
  },
  actionsContainer: {
    gap: 16,
  },
  saveButton: {
    borderRadius: 14,
    height: 56,
    // ...ThemeUtils.getShadow({}),
  },
  shareButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  shareText: {
    fontWeight: '600',
  },
});

// Theme utilities (make sure these are imported or defined)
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

export default EstimationResults;