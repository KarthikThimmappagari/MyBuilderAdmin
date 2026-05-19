import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Header, Icon } from '@/components';
import { BaseColor, BaseStyle } from '@/config';
import Text from '@/components/Text';
import { useTheme } from '@/config';

const PackageComparisonScreen = ({ route, navigation }) => {
  const { estimationData, inputData } = route.params || {};
  const { colors } = useTheme();

  // Package color mapping using theme colors
  const packageColors = {
    'Basic': colors.success,
    'Classic': colors.primary,
    'Premium': colors.warning,
    'Royale': colors.accent
  };

  const PackageCard = ({ packageData, index }) => {
    const packageColor = packageColors[packageData.package_name] || colors.primary;

    return (
      <View style={[
        styles.packageCard,
        {
          borderLeftColor: packageColor,
          backgroundColor: colors.card,
          // borderColor: BaseColor.dividerColor
        }
      ]}>
        <View style={styles.packageHeader}>
          <Text body1 bold style={{ color: packageColors[index], marginBottom: 4 }}>
            {packageData.package_name}
          </Text>
          <Text body2 style={{ color: colors.textSecondary }}>
            -₹{packageData.rate_per_sqft}/sq.ft (Incl.GST)
          </Text>
        </View>

        <View style={styles.costSection}>
          <Text body1 style={[styles.costTitle, { color: colors.text }]}>
            Build Up Cost
          </Text>
          <View style={styles.costRow}>
            <Text caption1 style={[styles.costDetail, { color: colors.textSecondary }]}>
              {inputData?.buildUpArea} sq.ft *₹{packageData.rate_per_sqft}/sq.ft
            </Text>
            <Text body1 style={[styles.costAmount, { color: colors.text }]}>
              ₹{packageData.build_up_cost?.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* <View style={styles.costSection}>
          <Text body1 style={[styles.costTitle, { color: colors.text }]}>
            Car Parking Cost
          </Text>
          <View style={styles.costRow}>
            <Text caption1 style={[styles.costDetail, { color: colors.textSecondary }]}>
              {inputData?.carParking} unit(s) * 130 sq.ft
            </Text>
            <Text body1 style={[styles.costAmount, { color: colors.text }]}>
              ₹{packageData.parking_cost?.toLocaleString()}
            </Text>
          </View>
        </View> */}

        {/* <View style={styles.costSection}>
          <Text body1 style={[styles.costTitle, { color: colors.text }]}>
            Balcony
            & Utility Area
          </Text>
          <View style={styles.costRow}>
            <Text caption1 style={[styles.costDetail, { color: colors.textSecondary }]}>
              {inputData?.balconyArea} sq.ft
            </Text>
            <Text body1 style={[styles.costAmount, { color: colors.text }]}>
              ₹{packageData.balcony_cost?.toLocaleString()}
            </Text>
          </View>
        </View> */}

        <View style={[styles.totalSection, { borderTopColor: colors.border }]}>
          <Text headline style={[styles.totalText, { color: colors.text }]}>
            Total Cost
          </Text>
          <Text title3 style={[styles.totalAmount, { color: colors.primary }]}>
            ₹{packageData.total_cost?.toLocaleString()}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: BaseColor.whiteColor }]}>
      <Header
        title={'Compare Packages'}
        renderLeft={() => {
          return <Icon name="angle-left" size={20} color={BaseColor.primary} enableRTL={true} />;
        }}
        onPressLeft={() => {
          navigation.goBack();
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {estimationData && estimationData.map((packageData, index) => (
          <PackageCard
            key={packageData.package_name || index}
            packageData={packageData}
            index={index}
          />
        ))}

        {inputData && (
          <View style={[styles.summarySection, { backgroundColor: colors.card }]}>
            <Text headline style={[styles.summaryTitle, { color: colors.text }]}>
              Project Summary
            </Text>
            <View style={styles.summaryRow}>
              <Text body2 style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Build Up Area:
              </Text>
              <Text body1 style={[styles.summaryValue, { color: colors.text }]}>
                {inputData.buildUpArea} sq.ft
              </Text>
            </View>
            {/* <View style={styles.summaryRow}>
              <Text body2 style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Car Parking:
              </Text>
              <Text body1 style={[styles.summaryValue, { color: colors.text }]}>
                {inputData.carParking} unit(s)
              </Text>
            </View> */}
            {/* <View style={styles.summaryRow}>
              <Text body2 style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Balcony Area:
              </Text>
              <Text body1 style={[styles.summaryValue, { color: colors.text }]}>
                {inputData.balconyArea} sq.ft
              </Text>
            </View> */}
            <View style={styles.summaryRow}>
              <Text body2 style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Location:
              </Text>
              <Text body1 style={[styles.summaryValue, { color: colors.text }]}>
                {inputData.location}
              </Text>
            </View>
          </View>
        )}

        <View style={[styles.footer, { backgroundColor: colors.success + '20' }]}>
          <Text caption1 style={[styles.footerText, { color: colors.success }]}>
            ✔️ All prices include GST and are approximate.{'\n'}
            Contact us for detailed quotation.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  packageCard: {
    borderRadius: 12,
    padding: 20,
    borderWidth: 0.5,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderBottomColor: BaseColor.dividerColor,
    borderTopColor: BaseColor.dividerColor,
    borderRightColor: BaseColor.dividerColor,
    ...BaseStyle.card,
  },
  packageHeader: {
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
    paddingBottom: 12,
  },
  costSection: {
    marginBottom: 12,
  },
  costTitle: {
    marginBottom: 4,
    fontWeight: '600',
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  costDetail: {
    flex: 1,
  },
  costAmount: {
    fontWeight: '600',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  totalText: {
    fontWeight: 'bold',
  },
  totalAmount: {
    fontWeight: 'bold',
  },
  summarySection: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    ...BaseStyle.card,
  },
  summaryTitle: {
    marginBottom: 12,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontWeight: '500',
  },
  summaryValue: {
    fontWeight: '600',
  },
  footer: {
    padding: 16,
    borderRadius: 8,
    marginTop: 8,
  },
  footerText: {
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default PackageComparisonScreen;