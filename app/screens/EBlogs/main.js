import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '@/components/Header/Header';
import { Icon } from '@/components';
import { BaseColor, useTheme } from '@/config';
import Text from '@/components/Text';

const BlogsScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();
  const fetchBlogs = async () => {
    try {
      const response = await fetch('https://buildncraft.in/api/get_blogs.php');
      const data = await response.json();
      if (data.status) {
        setBlogs(data.data);
      }
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBlogs();
  };

  const onBlogPress = (blog) => {
    navigation.navigate('SingleBlogScreen', { blog });
  };

  const renderBlogCard = (blog) => (
    <TouchableOpacity
      key={blog.id}
      style={[styles.blogCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => onBlogPress(blog)}
    >
      <Image
        source={{ uri: `https://buildncraft.in/uploads_blog/${blog.image}` }}
        style={styles.blogImage}
        resizeMode="cover"
      />
      <View style={styles.blogContent}>
        <Text style={[styles.blogTitle, { color: colors.text }]} numberOfLines={2}>
          {blog.title}
        </Text>
        <Text style={[styles.blogAuthor, { color: colors.textSecondary }]}>
          By {blog.author}
        </Text>
        <Text style={[styles.blogExcerpt, { color: colors.textSecondary }]} numberOfLines={3}>
          {blog.description.replace(/<[^>]*>/g, '').substring(0, 120)}...
        </Text>
      </View>
      <View style={styles.readMore}>
        <Text style={[styles.readMoreText, { color: colors.primary }]}>
          Read More
        </Text>
        <Icon name="arrow-right" size={14} color={colors.primary} solid />
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* <Header
          title="Blogs & Articles"
          renderLeft={() => (
            <Icon name="angle-left" size={20} color={colors.primary} enableRTL={true} />
          )}
          onPressLeft={() => navigation.goBack()}
        /> */}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading articles...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]} edges={['left', 'right', 'bottom']}>
      <Header
        title="Blogs & Articles"
        renderLeft={() => (
          <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />
        )}
        onPressLeft={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Latest Blogs
        </Text>
        <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
          Expert insights and construction tips
        </Text>

        <View style={styles.blogsContainer}>
          {blogs.map((blog) => renderBlogCard(blog))}
        </View>

        {blogs.length === 0 && (
          <View style={styles.emptyContainer}>
            <Icon name="newspaper" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No articles available at the moment
            </Text>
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
  scrollView: {
    flex: 1,
  },
  scrollContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  blogsContainer: {
    gap: 16,
  },
  blogCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  blogImage: {
    width: '100%',
    height: 160,
  },
  blogContent: {
    padding: 16,
  },
  blogTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    lineHeight: 24,
  },
  blogAuthor: {
    fontSize: 14,
    marginBottom: 8,
  },
  blogExcerpt: {
    fontSize: 14,
    lineHeight: 20,
  },
  readMore: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  readMoreText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
  },
});

export default BlogsScreen;