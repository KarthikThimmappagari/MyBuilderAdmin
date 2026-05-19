import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ActivityIndicator, TextInput, ScrollView } from 'react-native';
import { Text, Icon } from '@/components';
import { aiService } from '@/services/aiService';

const AIAnalysisCard = ({ dashboardData }) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);
  const [question, setQuestion] = useState('');
  const [chatResponse, setChatResponse] = useState(null);
  const [sortOrder, setSortOrder] = useState('none'); // 'asc', 'desc', 'priority'

  const performAnalysis = async () => {
    setLoading(true);
    setError(null);
    setChatResponse(null);
    try {
      const result = await aiService.generateAnalytics(dashboardData);
      setAnalysis(result);
    } catch (err) {
      setError('Could not connect to Ollama. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleAsk = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await aiService.askQuestion(question, dashboardData);
      setChatResponse(result);
    } catch (err) {
      setError('AI request failed. Check Ollama status.');
    } finally {
      setLoading(false);
    }
  };

  const getSortedList = (list) => {
    if (!list) return [];
    let sorted = [...list];
    if (sortOrder === 'desc') sorted.sort((a, b) => b.value - a.value);
    if (sortOrder === 'asc') sorted.sort((a, b) => a.value - b.value);
    if (sortOrder === 'priority') {
      const pMap = { 'High': 3, 'Medium': 2, 'Low': 1 };
      sorted.sort((a, b) => (pMap[b.priority] || 0) - (pMap[a.priority] || 0));
    }
    return sorted;
  };

  const getSentimentIcon = (sentiment) => {
    switch (sentiment?.toLowerCase()) {
      case 'positive': return { name: 'smile', color: '#10B981' };
      case 'warning': return { name: 'exclamation-triangle', color: '#EF4444' };
      default: return { name: 'info-circle', color: '#3B82F6' };
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={styles.aiIcon}>
            <Icon name="brain" size={16} color="#6C5CE7" />
          </View>
          <Text headline bold style={{ marginLeft: 10, color: '#1E293B' }}>AI Analytics & Chat</Text>
        </View>
        <TouchableOpacity onPress={performAnalysis} style={styles.refreshBtn}>
          <Icon name="sync" size={14} color="#64748B" />
        </TouchableOpacity>
      </View>

      {/* Chat Input Area */}
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          placeholder="Ask about your business data..."
          placeholderTextColor="#94A3B8"
          value={question}
          onChangeText={setQuestion}
          onSubmitEditing={handleAsk}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleAsk}>
          <Icon name="paper-plane" size={14} color="#FFF" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color="#6C5CE7" size="small" />
          <Text caption1 style={{ marginTop: 10, color: '#64748B' }}>Processing your data...</Text>
        </View>
      ) : error ? (
        <Text caption1 style={styles.errorText}>{error}</Text>
      ) : chatResponse ? (
        <View>
          <Text subhead bold style={styles.chatAnswerTitle}>AI Answer:</Text>
          <Text body2 style={styles.chatAnswer}>{chatResponse.answer}</Text>

          {chatResponse.data_list?.length > 0 && (
            <View style={{ marginTop: 15 }}>
              <View style={styles.listHeader}>
                <Text overline bold style={{ color: '#64748B' }}>INTERACTIVE DATA LIST</Text>
                <View style={styles.sortControls}>
                  <TouchableOpacity onPress={() => setSortOrder('desc')} style={[styles.sortBtn, sortOrder === 'desc' && styles.sortBtnActive]}>
                    <Icon name="sort-amount-down" size={10} color={sortOrder === 'desc' ? '#FFF' : '#64748B'} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setSortOrder('priority')} style={[styles.sortBtn, sortOrder === 'priority' && styles.sortBtnActive]}>
                    <Text overline bold style={{ color: sortOrder === 'priority' ? '#FFF' : '#64748B', fontSize: 8 }}>PRIO</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {getSortedList(chatResponse.data_list).map((item, i) => (
                <View key={i} style={styles.listItem}>
                  <View style={[styles.priorityIndicator, { backgroundColor: item.priority === 'High' ? '#EF4444' : item.priority === 'Medium' ? '#F59E0B' : '#64748B' }]} />
                  <View style={{ flex: 1 }}>
                    <View style={styles.listRow}>
                      <Text body2 bold>{item.label}</Text>
                      {item.value != null && item.value !== '' && (
                        <Text caption1 bold primaryColor>{item.value}</Text>
                      )}
                    </View>
                    <Text caption2 style={{ color: '#64748B' }}>{item.description}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      ) : analysis ? (
        <View>
          <View style={styles.sentimentRow}>
            <Icon {...getSentimentIcon(analysis.sentiment)} size={14} />
            <Text overline bold style={{ marginLeft: 6, color: getSentimentIcon(analysis.sentiment).color }}>
              {analysis.sentiment?.toUpperCase()} STATUS
            </Text>
          </View>

          <Text subhead style={styles.summary}>{analysis.summary}</Text>

          <View style={styles.insightBox}>
            <Text caption2 bold style={{ color: '#64748B', marginBottom: 4 }}>FINANCIAL HEALTH</Text>
            <Text caption1 style={{ color: '#1E293B' }}>{analysis.financial_health}</Text>
          </View>

          {analysis.recommendations?.map((rec, i) => (
            <View key={i} style={styles.recItem}>
              <Icon name="check-circle" size={10} color="#10B981" />
              <Text caption1 style={{ marginLeft: 8, color: '#475569', flex: 1 }}>{rec}</Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Text caption1 style={{ color: '#64748B', textAlign: 'center', marginBottom: 15 }}>
            Ask a specific question above or tap the sync icon for a full business health analysis.
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: "#6C5CE7",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  aiIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#6C5CE715',
    alignItems: 'center',
    justifyContent: 'center'
  },
  inputWrapper: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 14,
    color: '#1E293B',
    paddingVertical: 0
  },
  sendBtn: {
    backgroundColor: '#6C5CE7',
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center'
  },
  sentimentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  summary: {
    color: '#1E293B',
    lineHeight: 20,
    marginBottom: 15
  },
  insightBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    borderLeftWidth: 3,
    borderLeftColor: '#6C5CE7'
  },
  recItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 10
  },
  errorText: {
    color: '#EF4444',
    textAlign: 'center',
    padding: 10
  },
  refreshBtn: {
    padding: 5
  },
  chatAnswerTitle: {
    color: '#6C5CE7',
    marginBottom: 5
  },
  chatAnswer: {
    color: '#334155',
    lineHeight: 20,
    marginBottom: 15
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9'
  },
  sortControls: {
    flexDirection: 'row'
  },
  sortBtn: {
    marginLeft: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center'
  },
  sortBtnActive: {
    backgroundColor: '#6C5CE7',
    borderColor: '#6C5CE7'
  },
  listItem: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    alignItems: 'center'
  },
  priorityIndicator: {
    width: 4,
    height: '100%',
    borderRadius: 2,
    marginRight: 10
  },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  }
});

export default AIAnalysisCard;
