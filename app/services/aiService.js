import { Platform } from 'react-native';
import { BaseSetting } from '@/config';

/**
 * Service to interact with local/remote Ollama API
 */
export const aiService = {
  /**
   * Generates a summary/analysis from dashboard data
   * @param {Object} dashboardData 
   * @param {string} model - e.g. 'llama3', 'mistral'
   */
  generateAnalytics: async (dashboardData, model = 'llama3') => {
    try {
      let baseUrl = BaseSetting.ollamaBaseUrl || 'http://localhost:11434';

      // Auto-fix for Android emulator if using localhost
      if (Platform.OS === 'android' && baseUrl.includes('localhost')) {
        baseUrl = baseUrl.replace('localhost', '10.0.2.2');
      }
      if (Platform.OS === 'android' && baseUrl.includes('127.0.0.1')) {
        baseUrl = baseUrl.replace('127.0.0.1', '10.0.2.2');
      }

      const prompt = `
        You are an expert Construction Business Analyst. 
        Analyze the following dashboard data for "BuildNCraft" and provide a concise JSON-formatted summary.
        
        DATA:
        - Project Stats: ${JSON.stringify(dashboardData.project_stats)}
        - Leads Summary: ${JSON.stringify(dashboardData.leads_summary)}
        - Material Usage: ${JSON.stringify(dashboardData.material_usage?.slice(0, 5))}
        - Recent Tasks: ${JSON.stringify(dashboardData.task_summary)}
        
        Provide the analysis in this JSON structure (don't include markdown backticks):
        {
          "summary": "Main business health overview",
          "financial_health": "Brief on budget vs actuals",
          "recommendations": ["Point 1", "Point 2"],
          "sentiment": "Positive/Neutral/Warning"
        }
      `;

      const response = await fetch(`${baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: model,
          prompt: prompt,
          stream: false,
          format: 'json'
        }),
      });

      if (!response.ok) throw new Error('Ollama connection failed');

      const result = await response.json();
      return JSON.parse(result.response);
    } catch (error) {
      console.error('AI Analytics Error:', error);
      throw error;
    }
  },

  /**
   * Handles custom user questions about the dashboard data
   */
  askQuestion: async (question, dashboardData, model = 'llama3') => {
    try {
      let baseUrl = BaseSetting.ollamaBaseUrl || 'http://localhost:11434';
      if (Platform.OS === 'android' && baseUrl.includes('localhost')) baseUrl = baseUrl.replace('localhost', '10.0.2.2');

      const prompt = `
        You are an AI Business Intelligence Assistant for BuildNCraft.
        User Question: "${question}"
        
        DATA CONTEXT:
        - Lead Stats: ${JSON.stringify(dashboardData.leads_summary)}
        - Project Stats: ${JSON.stringify(dashboardData.project_stats)}
        - Materials: ${JSON.stringify(dashboardData.material_usage?.slice(0, 10))}
        - Recent Tasks: ${JSON.stringify(dashboardData.task_summary)}

        Provide a structured response. If the user asks for a list or analysis, return it as a JSON array of items that can be sorted by 'value' or 'priority'.
        
        Format (don't include markdown backticks):
        {
          "answer": "Direct textual answer to the question",
          "data_list": [
            {"label": "Title/Name", "value": 123, "priority": "High/Medium/Low", "description": "Details"}
          ],
          "sort_suggestion": "priority"
        }
      `;

      const response = await fetch(`${baseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, prompt, stream: false, format: 'json' }),
      });

      if (!response.ok) throw new Error('Ollama failed');
      const result = await response.json();
      return JSON.parse(result.response);
    } catch (error) {
      console.error('AI Question Error:', error);
      throw error;
    }
  }
};
