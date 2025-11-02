import axios from 'axios';
import logger from '../utils/logger.js';
import { AppError } from '../utils/errorHandler.js';

class N8nService {
  constructor() {
    this.baseURL = process.env.N8N_API_URL || 'http://localhost:5678/api/v1';
    this.apiKey = process.env.N8N_API_KEY;
    this.webhookURL = process.env.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook';

    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'X-N8N-API-KEY': this.apiKey,
        'Content-Type': 'application/json'
      }
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      response => response,
      error => {
        logger.error('n8n API Error:', error.response?.data || error.message);
        throw new AppError(
          `n8n API Error: ${error.response?.data?.message || error.message}`,
          error.response?.status || 500
        );
      }
    );
  }

  // Create a new workflow in n8n
  async createWorkflow(workflowData) {
    try {
      const response = await this.client.post('/workflows', {
        name: workflowData.name,
        nodes: workflowData.nodes || [],
        connections: workflowData.connections || {},
        settings: workflowData.settings || {},
        active: false
      });

      logger.info(`Created n8n workflow: ${response.data.id}`);
      return response.data;
    } catch (error) {
      logger.error('Error creating n8n workflow:', error);
      throw error;
    }
  }

  // Get workflow by ID
  async getWorkflow(workflowId) {
    try {
      const response = await this.client.get(`/workflows/${workflowId}`);
      return response.data;
    } catch (error) {
      logger.error(`Error fetching n8n workflow ${workflowId}:`, error);
      throw error;
    }
  }

  // Update workflow
  async updateWorkflow(workflowId, updateData) {
    try {
      const response = await this.client.patch(`/workflows/${workflowId}`, updateData);
      logger.info(`Updated n8n workflow: ${workflowId}`);
      return response.data;
    } catch (error) {
      logger.error(`Error updating n8n workflow ${workflowId}:`, error);
      throw error;
    }
  }

  // Delete workflow
  async deleteWorkflow(workflowId) {
    try {
      await this.client.delete(`/workflows/${workflowId}`);
      logger.info(`Deleted n8n workflow: ${workflowId}`);
      return { success: true };
    } catch (error) {
      logger.error(`Error deleting n8n workflow ${workflowId}:`, error);
      throw error;
    }
  }

  // Activate workflow
  async activateWorkflow(workflowId) {
    try {
      const response = await this.client.patch(`/workflows/${workflowId}`, {
        active: true
      });
      logger.info(`Activated n8n workflow: ${workflowId}`);
      return response.data;
    } catch (error) {
      logger.error(`Error activating n8n workflow ${workflowId}:`, error);
      throw error;
    }
  }

  // Deactivate workflow
  async deactivateWorkflow(workflowId) {
    try {
      const response = await this.client.patch(`/workflows/${workflowId}`, {
        active: false
      });
      logger.info(`Deactivated n8n workflow: ${workflowId}`);
      return response.data;
    } catch (error) {
      logger.error(`Error deactivating n8n workflow ${workflowId}:`, error);
      throw error;
    }
  }

  // Execute workflow manually
  async executeWorkflow(workflowId, data = {}) {
    try {
      const response = await this.client.post(`/workflows/${workflowId}/execute`, {
        data
      });
      logger.info(`Executed n8n workflow: ${workflowId}`);
      return response.data;
    } catch (error) {
      logger.error(`Error executing n8n workflow ${workflowId}:`, error);
      throw error;
    }
  }

  // Get workflow executions
  async getExecutions(workflowId, options = {}) {
    try {
      const params = {
        workflowId,
        limit: options.limit || 20,
        ...options
      };

      const response = await this.client.get('/executions', { params });
      return response.data;
    } catch (error) {
      logger.error(`Error fetching executions for workflow ${workflowId}:`, error);
      throw error;
    }
  }

  // Get specific execution details
  async getExecution(executionId) {
    try {
      const response = await this.client.get(`/executions/${executionId}`);
      return response.data;
    } catch (error) {
      logger.error(`Error fetching execution ${executionId}:`, error);
      throw error;
    }
  }

  // Delete execution
  async deleteExecution(executionId) {
    try {
      await this.client.delete(`/executions/${executionId}`);
      logger.info(`Deleted execution: ${executionId}`);
      return { success: true };
    } catch (error) {
      logger.error(`Error deleting execution ${executionId}:`, error);
      throw error;
    }
  }

  // Get all workflows
  async getAllWorkflows() {
    try {
      const response = await this.client.get('/workflows');
      return response.data;
    } catch (error) {
      logger.error('Error fetching all workflows:', error);
      throw error;
    }
  }

  // Get workflow statistics
  async getWorkflowStatistics(workflowId) {
    try {
      const executions = await this.getExecutions(workflowId, { limit: 100 });

      const stats = {
        totalExecutions: executions.length,
        successCount: 0,
        errorCount: 0,
        runningCount: 0,
        averageExecutionTime: 0
      };

      let totalTime = 0;

      executions.forEach(execution => {
        switch (execution.status) {
          case 'success':
            stats.successCount++;
            if (execution.executionTime) {
              totalTime += execution.executionTime;
            }
            break;
          case 'error':
            stats.errorCount++;
            break;
          case 'running':
            stats.runningCount++;
            break;
        }
      });

      if (stats.successCount > 0) {
        stats.averageExecutionTime = totalTime / stats.successCount;
      }

      return stats;
    } catch (error) {
      logger.error(`Error fetching workflow statistics for ${workflowId}:`, error);
      throw error;
    }
  }

  // Create webhook for workflow
  async createWebhook(workflowId, path) {
    const webhookUrl = `${this.webhookURL}/${path}`;
    logger.info(`Created webhook URL for workflow ${workflowId}: ${webhookUrl}`);
    return webhookUrl;
  }

  // Test workflow connection
  async testConnection() {
    try {
      const response = await this.client.get('/workflows');
      logger.info('n8n connection test successful');
      return { success: true, message: 'Connected to n8n successfully' };
    } catch (error) {
      logger.error('n8n connection test failed:', error);
      throw new AppError('Failed to connect to n8n', 500);
    }
  }
}

export default new N8nService();
