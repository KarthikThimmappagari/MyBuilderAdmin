import React, { useState, useEffect } from 'react';
import {
  View,
  // Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Animated
} from 'react-native';
import { useTheme, BaseStyle } from '@/config'; // Adjust path as needed
import { Header, Icon, Text, SafeAreaView } from '@/components';

const FAQPage = (props) => {
  const { navigation } = props
  const { colors, baseColors } = useTheme();
  const [faqs, setFaqs] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const animation = useState(new Animated.Value(0))[0];

  useEffect(() => {
    fetchFAQs();
  }, []);

  const fetchFAQs = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://buildncraft.in/api/get_faqs.php');
      console.log('response', !response.ok);

      if (!response.ok) {
        throw new Error('Failed to fetch FAQs');
      }

      const data = await response.json();

      if (data.status == 'success') {
        console.log("112");
        setFaqs(data.faqs);
      } else {
        throw new Error('Invalid data format');
      }
    } catch (err) {
      setError(err.message);
      console.error('Error fetching FAQs:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleFAQ = (id) => {
    if (expandedId === id) {
      setExpandedId(null);
      Animated.timing(animation, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      setExpandedId(id);
      Animated.timing(animation, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };

  const renderFAQItem = (faq) => {
    const isExpanded = expandedId === faq.id;

    const rotateAnimation = animation.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '180deg']
    });

    return (
      <View
        key={faq.id}
        style={[
          styles.faqItem,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            shadowColor: colors.border
          }
        ]}
      >
        <TouchableOpacity
          style={styles.faqHeader}
          onPress={() => toggleFAQ(faq.id)}
          activeOpacity={0.7}
        >
          <View style={styles.questionContainer}>
            {/* <View style={[styles.numberBadge, { backgroundColor: colors.primary }]}>
              <Text style={[styles.numberText, { color: colors.textInverse }]}>
                {faq.sort_order || faq.id}
              </Text>
            </View> */}
            <Text
              style={[
                styles.questionText,
                {
                  color: colors.text,
                  flex: 1
                }
              ]}
              numberOfLines={2}
            >
              {faq.question}
            </Text>
          </View>

          <Animated.View style={{ transform: [{ rotate: rotateAnimation }] }}>
            <Text style={[styles.arrow, { color: colors.primary }]}>
              ▼
            </Text>
          </Animated.View>
        </TouchableOpacity>

        {isExpanded && (
          <Animated.View
            style={[
              styles.answerContainer,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.divider
              }
            ]}
          >
            <Text style={[styles.answerText, { color: colors.textSecondary }]}>
              {faq.answer}
            </Text>
          </Animated.View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading FAQs...
          </Text>
        </View>
      </View>
    );
  }

  // if (error) {
  //   return (
  //     <View style={[styles.container, { backgroundColor: colors.background }]}>
  //       <Header title="FAQs" />
  //       <View style={styles.errorContainer}>
  //         <Text style={[styles.errorIcon, { color: colors.error }]}>⚠️</Text>
  //         <Text style={[styles.errorText, { color: colors.text }]}>
  //           Failed to load FAQs
  //         </Text>
  //         <Text style={[styles.errorSubtext, { color: colors.textSecondary }]}>
  //           {error}
  //         </Text>
  //         <TouchableOpacity
  //           style={[styles.retryButton, { backgroundColor: colors.primary }]}
  //           onPress={fetchFAQs}
  //         >
  //           <Text style={[styles.retryButtonText, { color: colors.textInverse }]}>
  //             Try Again
  //           </Text>
  //         </TouchableOpacity>
  //       </View>
  //     </View>
  //   );
  // }

  return (
    <SafeAreaView style={[BaseStyle.safeAreaView]} edges={['right', 'top', 'left']}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header
          title="Faqs"
          renderLeft={() => {
            return <Icon name="angle-left" size={20} color={colors.text} />;
          }}
          onPressLeft={() => {
            navigation.goBack();
          }}
        />



        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Hero Section */}
          {/* <View style={styles.heroSection}>
          <Text style={[styles.heroTitle, { color: colors.text }]}>
            Answers to Your Questions
          </Text>
          <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
            Find answers to your most common queries about home construction with Build N Craft
          </Text>
        </View> */}
          {console.log("faqs", faqs)
          }
          {/* FAQ Count */}
          {/* <View style={[styles.countBadge, { backgroundColor: colors.primary }]}>
          <Text style={[styles.countText, { color: colors.textInverse }]}>
            {faqs.length} Questions
          </Text>
        </View> */}

          {/* FAQ List */}
          <View style={styles.faqList}>
            {faqs.map(renderFAQItem)}
          </View>

          {/* Contact Section */}
          <View
            style={[
              styles.contactSection,
              {
                backgroundColor: colors.card,
                borderColor: colors.border
              }
            ]}
          >
            <Text style={[styles.contactTitle, { color: colors.text }]}>
              Still have questions?
            </Text>
            <Text style={[styles.contactText, { color: colors.textSecondary }]}>
              Our team is here to help you with any additional questions about your construction project.
            </Text>
            <TouchableOpacity
              style={[styles.contactButton, { backgroundColor: colors.primary }]}
              onPress={() => {/* Navigate to contact page */ }}
            >
              <Text style={[styles.contactButtonText, { color: colors.textInverse }]}>
                Contact Us
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>

  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  countBadge: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 24,
  },
  countText: {
    fontSize: 14,
    fontWeight: '600',
  },
  faqList: {
    gap: 12,
  },
  faqItem: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  questionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  numberBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  numberText: {
    fontSize: 14,
    fontWeight: '600',
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    lineHeight: 20,
  },
  arrow: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  answerContainer: {
    padding: 16,
    borderTopWidth: 1,
  },
  answerText: {
    fontSize: 15,
    lineHeight: 22,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtext: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  contactSection: {
    marginTop: 32,
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  contactTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  contactText: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  contactButton: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  contactButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default FAQPage;