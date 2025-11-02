import Workflow from '../models/Workflow.js';
import ExecutionLog from '../models/ExecutionLog.js';
import User from '../models/User.js';
import n8nService from '../services/n8nService.js';
import { asyncHandler } from '../utils/errorHandler.js';
import { NotFoundError, AuthorizationError, ValidationError } from '../utils/errorHandler.js';
import logger from '../utils/logger.js';

// @desc    Create new workflow
// @route   POST /api/v1/workflows
// @access  Private
export const createWorkflow = asyncHandler(async (req, res) => {
  const { name, description, nodes, connections, settings, category, tags } = req.body;

  // Check subscription
  if (!req.user.hasActiveSubscription()) {
    throw new AuthorizationError('Active subscription required to create workflows');
  }

  // Create workflow in n8n
  const n8nWorkflow = await n8nService.createWorkflow({
    name,
    nodes: nodes || [],
    connections: connections || {},
    settings: settings || {}
  });

  // Create workflow in our database
  const workflow = await Workflow.create({
    name,
    description,
    owner: req.user._id,
    n8nWorkflowId: n8nWorkflow.id,
    nodes: n8nWorkflow.nodes,
    connections: n8nWorkflow.connections,
    settings: n8nWorkflow.settings,
    category,
    tags
  });

  // Add workflow to user's workflows
  await User.findByIdAndUpdate(req.user._id, {
    $push: { workflows: workflow._id }
  });

  logger.info(`Workflow created: ${workflow._id} by user: ${req.user.email}`);

  res.status(201).json({
    success: true,
    message: 'Workflow created successfully',
    data: { workflow }
  });
});

// @desc    Get all workflows for user
// @route   GET /api/v1/workflows
// @access  Private
export const getWorkflows = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, category, search } = req.query;

  const query = { owner: req.user._id };

  if (status) query.status = status;
  if (category) query.category = category;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }

  const workflows = await Workflow.find(query)
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec();

  const count = await Workflow.countDocuments(query);

  res.json({
    success: true,
    data: {
      workflows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }
  });
});

// @desc    Get workflow by ID
// @route   GET /api/v1/workflows/:id
// @access  Private
export const getWorkflow = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findById(req.params.id);

  if (!workflow) {
    throw new NotFoundError('Workflow not found');
  }

  // Check ownership or public access
  if (workflow.owner.toString() !== req.user._id.toString() && !workflow.isPublic) {
    throw new AuthorizationError('Not authorized to access this workflow');
  }

  // Get latest data from n8n
  try {
    const n8nWorkflow = await n8nService.getWorkflow(workflow.n8nWorkflowId);
    workflow.nodes = n8nWorkflow.nodes;
    workflow.connections = n8nWorkflow.connections;
    workflow.settings = n8nWorkflow.settings;
  } catch (error) {
    logger.warn(`Could not fetch n8n workflow data: ${error.message}`);
  }

  res.json({
    success: true,
    data: { workflow }
  });
});

// @desc    Update workflow
// @route   PUT /api/v1/workflows/:id
// @access  Private
export const updateWorkflow = asyncHandler(async (req, res) => {
  let workflow = await Workflow.findById(req.params.id);

  if (!workflow) {
    throw new NotFoundError('Workflow not found');
  }

  if (workflow.owner.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to update this workflow');
  }

  const { name, description, nodes, connections, settings, status, tags, category } = req.body;

  // Update in n8n if structure changed
  if (name || nodes || connections || settings) {
    const updateData = {};
    if (name) updateData.name = name;
    if (nodes) updateData.nodes = nodes;
    if (connections) updateData.connections = connections;
    if (settings) updateData.settings = settings;

    await n8nService.updateWorkflow(workflow.n8nWorkflowId, updateData);
  }

  // Update in our database
  const updates = {};
  if (name) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (nodes) updates.nodes = nodes;
  if (connections) updates.connections = connections;
  if (settings) updates.settings = settings;
  if (status) updates.status = status;
  if (tags) updates.tags = tags;
  if (category) updates.category = category;

  workflow = await Workflow.findByIdAndUpdate(
    req.params.id,
    { $set: updates, $inc: { version: 1 } },
    { new: true, runValidators: true }
  );

  logger.info(`Workflow updated: ${workflow._id}`);

  res.json({
    success: true,
    message: 'Workflow updated successfully',
    data: { workflow }
  });
});

// @desc    Delete workflow
// @route   DELETE /api/v1/workflows/:id
// @access  Private
export const deleteWorkflow = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findById(req.params.id);

  if (!workflow) {
    throw new NotFoundError('Workflow not found');
  }

  if (workflow.owner.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to delete this workflow');
  }

  // Delete from n8n
  try {
    await n8nService.deleteWorkflow(workflow.n8nWorkflowId);
  } catch (error) {
    logger.warn(`Could not delete n8n workflow: ${error.message}`);
  }

  // Delete from database
  await workflow.deleteOne();

  // Remove from user's workflows
  await User.findByIdAndUpdate(req.user._id, {
    $pull: { workflows: workflow._id }
  });

  logger.info(`Workflow deleted: ${workflow._id}`);

  res.json({
    success: true,
    message: 'Workflow deleted successfully'
  });
});

// @desc    Activate workflow
// @route   POST /api/v1/workflows/:id/activate
// @access  Private
export const activateWorkflow = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findById(req.params.id);

  if (!workflow) {
    throw new NotFoundError('Workflow not found');
  }

  if (workflow.owner.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to activate this workflow');
  }

  if (!req.user.hasActiveSubscription()) {
    throw new AuthorizationError('Active subscription required to activate workflows');
  }

  // Activate in n8n
  await n8nService.activateWorkflow(workflow.n8nWorkflowId);

  workflow.status = 'active';
  await workflow.save();

  logger.info(`Workflow activated: ${workflow._id}`);

  res.json({
    success: true,
    message: 'Workflow activated successfully',
    data: { workflow }
  });
});

// @desc    Deactivate workflow
// @route   POST /api/v1/workflows/:id/deactivate
// @access  Private
export const deactivateWorkflow = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findById(req.params.id);

  if (!workflow) {
    throw new NotFoundError('Workflow not found');
  }

  if (workflow.owner.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to deactivate this workflow');
  }

  // Deactivate in n8n
  await n8nService.deactivateWorkflow(workflow.n8nWorkflowId);

  workflow.status = 'inactive';
  await workflow.save();

  logger.info(`Workflow deactivated: ${workflow._id}`);

  res.json({
    success: true,
    message: 'Workflow deactivated successfully',
    data: { workflow }
  });
});

// @desc    Execute workflow
// @route   POST /api/v1/workflows/:id/execute
// @access  Private
export const executeWorkflow = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findById(req.params.id);

  if (!workflow) {
    throw new NotFoundError('Workflow not found');
  }

  if (workflow.owner.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to execute this workflow');
  }

  if (!req.user.hasActiveSubscription()) {
    throw new AuthorizationError('Active subscription required to execute workflows');
  }

  const startTime = Date.now();

  // Execute in n8n
  const execution = await n8nService.executeWorkflow(workflow.n8nWorkflowId, req.body.data);

  const executionTime = Date.now() - startTime;
  const success = execution.status === 'success';

  // Log execution
  await ExecutionLog.create({
    workflow: workflow._id,
    user: req.user._id,
    n8nExecutionId: execution.id,
    status: execution.status,
    startTime: new Date(startTime),
    endTime: new Date(),
    executionTime,
    mode: 'manual',
    inputData: req.body.data,
    outputData: execution.data
  });

  // Update workflow statistics
  await workflow.recordExecution(success, executionTime);

  logger.info(`Workflow executed: ${workflow._id}, Status: ${execution.status}`);

  res.json({
    success: true,
    message: 'Workflow executed successfully',
    data: { execution }
  });
});

// @desc    Get workflow executions
// @route   GET /api/v1/workflows/:id/executions
// @access  Private
export const getWorkflowExecutions = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findById(req.params.id);

  if (!workflow) {
    throw new NotFoundError('Workflow not found');
  }

  if (workflow.owner.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to view workflow executions');
  }

  const { page = 1, limit = 20, status } = req.query;

  const query = { workflow: workflow._id };
  if (status) query.status = status;

  const executions = await ExecutionLog.find(query)
    .sort({ startTime: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec();

  const count = await ExecutionLog.countDocuments(query);

  res.json({
    success: true,
    data: {
      executions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }
  });
});

// @desc    Get workflow statistics
// @route   GET /api/v1/workflows/:id/statistics
// @access  Private
export const getWorkflowStatistics = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findById(req.params.id);

  if (!workflow) {
    throw new NotFoundError('Workflow not found');
  }

  if (workflow.owner.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to view workflow statistics');
  }

  res.json({
    success: true,
    data: {
      statistics: workflow.statistics,
      successRate: workflow.successRate
    }
  });
});

export default {
  createWorkflow,
  getWorkflows,
  getWorkflow,
  updateWorkflow,
  deleteWorkflow,
  activateWorkflow,
  deactivateWorkflow,
  executeWorkflow,
  getWorkflowExecutions,
  getWorkflowStatistics
};
