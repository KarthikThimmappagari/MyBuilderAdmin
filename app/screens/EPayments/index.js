import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useTheme } from '@/config';
import { Header, SafeAreaView, Icon } from '@/components';
import Text from '@/components/Text';
import { BaseColor, BaseStyle } from '@/config';
import { useDispatch, useSelector } from 'react-redux';

const PaymentScreen = ({ navigation, route }) => {

  const { colors } = useTheme();
  // const { projects } = route.params
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [projectBudget, setProjectBudget] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedPaymentId, setExpandedPaymentId] = useState(null);
  const authState = useSelector(state => state.auth);
  // const [userProjects, setUserProjects] = useState([]);
  const user = authState?.user || {};




  const fetchPayments = async (project, isRefresh = false,) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await fetch(
        'https://buildncraft.in/api/get_payment_schedule.php',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            project_id: project.data[0].id,
          }),
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      console.log('API get_payment_schedule.php Response:', data);

      if (data.status === 'success') {
        console.log("response", response);
        setPayments(data.payments || []);
        setSummary(data.summary || null);
        setProjectBudget(Number(data.project?.project_budget) || 0);
      } else {
        setPayments([]);
        setSummary(null);
        throw new Error(data.message || 'Failed to fetch payments');
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  const fetProjects = async () => {
    const API_USER_PROJECTS = 'https://buildncraft.in/api/get_user_projects.php';
    try {
      const response = await fetch(API_USER_PROJECTS,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ party_id: user.party_id })
        }
      )
      const data = await response.json()

      fetchPayments(data);


      // console.log("userProjects", );

      // console.log("response", response);

    }
    catch (error) {
      console.log("Projects getting issue :", error)

    }
  }

  useEffect(() => {
    fetProjects()
  }, []);



  const getStatusUI = (payment, colors) => {
    const status = payment?.status?.toLowerCase();
    const icon = payment?.status_icon || 'question-circle';

    let color = colors.textSecondary;

    // Priority 1: explicit status
    switch (status) {
      case 'paid':
        color = colors.success; // green
        break;

      case 'partial':
        color = colors.warning; // yellow
        break;

      case 'pending':
        color = colors.error; // red
        break;

      default:
        // fallback based on icon if status changes
        if (icon === 'check-circle') color = colors.success;
        else if (icon === 'exclamation-triangle') color = colors.warning;
        break;
    }

    return { icon, color };
  };



  const formatAmount = amount => {
    if (!amount) return '₹0';

    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(Number(amount));
  };

  const formatDate = dateString => {
    if (!dateString) return 'Date not set';

    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid date';

      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  const hasReceipts = receiptHistory =>
    Array.isArray(receiptHistory) && receiptHistory.length > 0;

  // const getPaidPercentage = () => {
  //   if (!summary?.total_calculated_amount) return 0;
  //   const total = Number(summary.total_calculated_amount) || 0;
  //   const paid = Number(summary.total_paid_amount) || 0;
  //   if (!total) return 0;
  //   return Math.round((paid / total) * 100);
  // };

  const getPaidPercentage = () => {
    const budget = Number(projectBudget) || 0;
    const paid = getTotalPaidAmount();

    if (!budget) return 0;
    return Math.round((paid / budget) * 100);
  };

  const getTotalPaidAmount = () => {
    return Number(summary?.total_paid_amount) || 0;
  };

  const toggleExpand = paymentId => {
    setExpandedPaymentId(prev =>
      prev === paymentId ? null : paymentId,
    );
  };

  const handleRefresh = () => {
    fetchPayments(true);
  };

  if (loading) {
    return (
      <SafeAreaView
        style={[
          BaseStyle.safeAreaView,
          { backgroundColor: colors.background },
        ]}
        edges={['right', 'top', 'left']}>
        <Header
          title="Payments"
          renderLeft={() => (
            <Icon
              name="angle-left"
              size={20}
              color={colors.text}
              enableRTL={true}
            />
          )}
          onPressLeft={() => navigation.goBack()}
          onPressRight={() => fetchPayments()}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text
            body2
            style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading payments...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const getBalanceAmount = () => {
    const budget = Number(projectBudget) || 0;
    const paid = getTotalPaidAmount();
    return Math.max(budget - paid, 0);
  };

  // const paidPercentage = getPaidPercentage();
  const paidAmount = getTotalPaidAmount();
  const balanceAmount = getBalanceAmount();
  const paidPercentage = getPaidPercentage();


  return (
    <SafeAreaView
      style={[
        BaseStyle.safeAreaView,
        { backgroundColor: colors.background },
      ]}
      edges={['right', 'top', 'left']}>
      <Header
        title="Payment Schedule"
        renderLeft={() => (
          <Icon
            name="angle-left"
            size={20}
            color={colors.text}
            enableRTL={true}
          />
        )}
        onPressLeft={() => navigation.goBack()}
        renderRight={() => (
          <TouchableOpacity
            onPress={handleRefresh}
            disabled={refreshing}>
            <Icon
              name="sync"
              size={18}
              color={
                refreshing ? colors.textSecondary : colors.primary
              }
            />
          </TouchableOpacity>
        )}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }>
        {/* MAIN PROJECT SUMMARY */}
        {summary && (
          <View
            style={[
              styles.summarySection,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                ...ThemeUtils.getShadow(colors),
              },
            ]}>
            <Text
              headline
              style={[styles.summaryTitle, { color: colors.text }]}>
              Payment Overview
            </Text>

            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text caption1 style={styles.statLabel}>Total Project Value</Text>
                <Text headline style={styles.statValue}>
                  {formatAmount(projectBudget)}
                </Text>
              </View>

              <View style={styles.summaryItem}>
                <Text caption1 style={styles.statLabel}>Paid Till Date</Text>
                <Text headline style={[styles.statValue, { color: colors.success }]}>
                  {formatAmount(paidAmount)}
                </Text>
              </View>
            </View>

            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text caption1 style={styles.statLabel}>Balance</Text>
                <Text headline style={[styles.statValue, { color: colors.warning }]}>
                  {formatAmount(balanceAmount)}
                </Text>
              </View>

              <View style={styles.summaryItem}>
                <Text caption1 style={styles.statLabel}>Overall Progress</Text>
                <Text headline style={styles.statValue}>
                  {paidPercentage}%
                </Text>
              </View>
            </View>

            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${paidPercentage}%` }
                ]}
              />
            </View>

            {/* 
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text
                  caption1
                  style={[
                    styles.statLabel,
                    { color: colors.textSecondary },
                  ]}>
                  Balance
                </Text>
                <Text
                  headline
                  style={[
                    styles.statValue,
                    { color: colors.warning },
                  ]}>
                  {formatAmount(summary.total_balance)}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text
                  caption1
                  style={[
                    styles.statLabel,
                    { color: colors.textSecondary },
                  ]}>
                  Overall Progress
                </Text>
                <Text
                  headline
                  style={[
                    styles.statValue,
                    { color: colors.text },
                  ]}>
                  {paidPercentage}%
                </Text>
              </View>
            </View> */}

            {/* Simple progress bar */}
            <View
              style={[
                styles.progressBar,
                { backgroundColor: colors.border },
              ]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: colors.success,
                    width: `${paidPercentage}%`,
                  },
                ]}
              />
            </View>
          </View>
        )}

        {/* TERM-WISE PAYMENTS */}
        <View style={styles.paymentsSection}>
          <View style={styles.sectionHeader}>
            <Text
              headline
              style={[
                styles.sectionTitle,
                { color: colors.text },
              ]}>
              Term-wise Payments
            </Text>
            <Text
              body2
              style={[
                styles.resultCount,
                { color: colors.textSecondary },
              ]}>
              {payments.length}{' '}
              {payments.length === 1 ? 'term' : 'terms'}
            </Text>
          </View>

          {payments.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon
                name="receipt"
                size={48}
                color={colors.textSecondary}
              />
              <Text
                body2
                style={[
                  styles.emptyText,
                  { color: colors.textSecondary },
                ]}>
                No payments found
              </Text>
              <Text
                caption1
                style={[
                  styles.emptySubtext,
                  { color: colors.textSecondary },
                ]}>
                No payment schedule available for this project.
              </Text>
            </View>
          ) : (
            console.log("payments", payments),
            payments.map((payment, index) => {
              // const statusColor = getStatusColor(payment.status);
              // const statusIcon = getStatusIcon(payment.status);
              const { icon: statusIcon, color: statusColor } = getStatusUI(payment, colors);

              const isExpanded =
                expandedPaymentId === payment.id;

              return (
                <View
                  key={payment.id || index}
                  style={[
                    styles.paymentCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      ...ThemeUtils.getShadow(colors),
                    },
                  ]}>
                  {/* HEADER (tap to expand) */}
                  <TouchableOpacity
                    onPress={() => toggleExpand(payment.id)}
                    activeOpacity={0.8}
                    style={styles.paymentHeader}>
                    <View style={styles.paymentInfo}>
                      <Text
                        headline
                        style={[
                          styles.paymentTitle,
                          { color: colors.text },
                        ]}>
                        {payment.payment_stage
                          ? payment.payment_stage
                          : `Term ${index + 1}`}
                      </Text>

                      <View style={styles.statusContainer}>
                        <Icon
                          name={statusIcon}
                          size={14}
                          color={statusColor}
                          style={styles.statusIcon}
                        />
                        <Text
                          caption1
                          style={[
                            styles.statusText,
                            {
                              color: statusColor,
                              textTransform: 'capitalize',
                            },
                          ]}>
                          {payment.status || 'Unknown'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.headerRight}>
                      <Text
                        body1
                        style={[
                          styles.amountText,
                          { color: colors.primary },
                        ]}>
                        {formatAmount(payment.paid_amount || 0)}
                      </Text>
                      <Icon
                        name={
                          isExpanded
                            ? 'chevron-up'
                            : 'chevron-down'
                        }
                        size={16}
                        color={colors.textSecondary}
                        style={{ marginTop: 8 }}
                      />
                    </View>
                  </TouchableOpacity>

                  {/* ALWAYS VISIBLE MAIN DETAILS */}
                  <View style={styles.paymentDetails}>
                    <View style={styles.detailRow}>
                      <Text
                        body2
                        style={[
                          styles.detailLabel,
                          { color: colors.textSecondary },
                        ]}>
                        Term Amount
                      </Text>
                      <Text
                        body2
                        style={[
                          styles.detailValue,
                          { color: colors.text },
                        ]}>
                        {formatAmount(payment.amount)}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text
                        body2
                        style={[
                          styles.detailLabel,
                          { color: colors.textSecondary },
                        ]}>
                        Balance
                      </Text>
                      <Text
                        body2
                        style={[
                          styles.detailValue,
                          { color: colors.warning },
                        ]}>
                        {formatAmount(payment.balance)}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text
                        body2
                        style={[
                          styles.detailLabel,
                          { color: colors.textSecondary },
                        ]}>
                        Due Date
                      </Text>
                      <Text
                        body2
                        style={[
                          styles.detailValue,
                          { color: colors.text },
                        ]}>
                        {formatDate(payment.pay_date)}
                      </Text>
                    </View>
                  </View>

                  {/* DROPDOWN EXTRA DETAILS */}
                  {isExpanded && (
                    <View style={styles.extraDetails}>
                      <View style={styles.detailRow}>
                        <Text
                          body2
                          style={[
                            styles.detailLabel,
                            { color: colors.textSecondary },
                          ]}>
                          Start Date
                        </Text>
                        <Text
                          body2
                          style={[
                            styles.detailValue,
                            { color: colors.text },
                          ]}>
                          {formatDate(payment.start_date)}
                        </Text>
                      </View>

                      <View style={styles.detailRow}>
                        <Text
                          body2
                          style={[
                            styles.detailLabel,
                            { color: colors.textSecondary },
                          ]}>
                          Percentage
                        </Text>
                        <Text
                          body2
                          style={[
                            styles.detailValue,
                            { color: colors.text },
                          ]}>
                          {payment.percentage
                            ? `${payment.percentage}%`
                            : '-'}
                        </Text>
                      </View>
                      {payment.work_stages ? (
                        <View style={styles.workStagesContainer}>
                          <Text style={styles.workStagesLabel}>Work Stages</Text>

                          {payment.work_stages
                            .split(/\d+\.\s*/g)
                            .filter(Boolean)
                            .map((stage, idx) => (
                              <View key={idx} style={styles.workStageItem}>
                                <View style={styles.workStageBullet} />
                                <Text style={styles.workStageText}>{stage.trim()}</Text>
                              </View>
                            ))}
                        </View>
                      ) : null}


                      {/* {payment.work_stages ? (
                        <View
                          style={[
                            styles.detailRow,
                            { alignItems: 'center' },
                          ]}>
                          <Text
                            body2
                            style={[
                              styles.detailLabel,
                              { color: colors.textSecondary },
                            ]}>
                            Work Stages
                          </Text>
                          <Text
                            body2
                            style={[
                              styles.detailValue,
                              {
                                color: colors.text,
                                flex: 1,
                                textAlign: 'right',
                              },
                            ]}>
                            {payment.work_stages}
                          </Text>
                        </View>
                      ) : null} */}

                      {payment.description ? (
                        <View
                          style={[
                            styles.detailRow,
                            { alignItems: 'flex-start' },
                          ]}>
                          <Text
                            body2
                            style={[
                              styles.detailLabel,
                              { color: colors.textSecondary },
                            ]}>
                            Description
                          </Text>
                          <Text
                            body2
                            style={[
                              styles.detailValue,
                              {
                                color: colors.text,
                                flex: 1,
                                textAlign: 'right',
                              },
                            ]}>
                            {payment.description}
                          </Text>
                        </View>
                      ) : null}

                      {hasReceipts(payment.receipt_history) ? (
                        <View style={styles.receiptsContainer}>
                          <Text style={styles.receiptsLabel}>Receipts</Text>
                          {payment.receipt_history.map((receipt, idx) => (
                            <View key={receipt.id || idx} style={styles.receiptItem}>
                              <View style={styles.receiptRow}>
                                <Text style={styles.receiptKey}>Amount</Text>
                                <Text style={styles.receiptValue}>
                                  {formatAmount(receipt.amount)}
                                </Text>
                              </View>
                              <View style={styles.receiptRow}>
                                <Text style={styles.receiptKey}>Date</Text>
                                <Text style={styles.receiptValue}>
                                  {formatDate(receipt.payment_date)}
                                </Text>
                              </View>
                              <View style={styles.receiptRow}>
                                <Text style={styles.receiptKey}>Mode</Text>
                                <Text style={styles.receiptValue}>
                                  {receipt.payment_mode || '—'}
                                </Text>
                              </View>
                              {receipt.description ? (
                                <View style={styles.receiptRow}>
                                  <Text style={styles.receiptKey}>Note</Text>
                                  <Text style={styles.receiptValue}>
                                    {receipt.description}
                                  </Text>
                                </View>
                              ) : null}
                            </View>
                          ))}
                        </View>
                      ) : null}
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: { marginTop: 16 },
  summarySection: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
  },
  summaryTitle: {
    marginBottom: 16,
    // fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryItem: {
    flex: 1,
    paddingRight: 8,
  },
  statLabel: {
    marginBottom: 4,
    fontWeight: '500',
  },
  statValue: {
    fontWeight: '700',
  },
  progressBar: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  paymentsSection: { marginBottom: 20 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: { fontWeight: '700' },
  resultCount: { fontWeight: '500' },
  paymentCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  paymentInfo: { flex: 1 },
  paymentTitle: { fontWeight: '700', marginBottom: 8 },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: { marginRight: 6 },
  statusText: { fontWeight: '600' },
  headerRight: { alignItems: 'flex-end' },
  amountText: { fontWeight: '700' },
  paymentDetails: { marginBottom: 4 },
  extraDetails: {
    marginTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailLabel: { fontWeight: '500' },
  detailValue: { fontWeight: '600' },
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
  workStagesContainer: {
    marginTop: 12,
  },

  workStagesLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280', // subtle gray
    marginBottom: 8,
  },

  workStageItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },

  workStageBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F59E0B', // warning / construction color
    marginTop: 6,
    marginRight: 10,
  },

  workStageText: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    lineHeight: 20,
  },
  receiptsContainer: {
    marginTop: 12,
  },
  receiptsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  receiptItem: {
    padding: 10,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E7EB',
    marginBottom: 8,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  receiptKey: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  receiptValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },

});

// Theme utilities
const ThemeUtils = {
  getShadow: colors => ({
    shadowColor: colors.border || '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  }),
};

export default PaymentScreen;
