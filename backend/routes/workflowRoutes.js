import express from 'express';
import {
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
} from '../controllers/workflowController.js';
import { protect, checkSubscription } from '../middleware/auth.js';
import {
  createWorkflowValidation,
  updateWorkflowValidation,
  mongoIdValidation,
  paginationValidation
} from '../middleware/validation.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Workflow CRUD routes
router.route('/')
  .get(paginationValidation, getWorkflows)
  .post(checkSubscription, createWorkflowValidation, createWorkflow);

router.route('/:id')
  .get(mongoIdValidation, getWorkflow)
  .put(mongoIdValidation, updateWorkflowValidation, updateWorkflow)
  .delete(mongoIdValidation, deleteWorkflow);

// Workflow actions
router.post('/:id/activate', mongoIdValidation, checkSubscription, activateWorkflow);
router.post('/:id/deactivate', mongoIdValidation, deactivateWorkflow);
router.post('/:id/execute', mongoIdValidation, checkSubscription, executeWorkflow);

// Workflow executions and statistics
router.get('/:id/executions', mongoIdValidation, paginationValidation, getWorkflowExecutions);
router.get('/:id/statistics', mongoIdValidation, getWorkflowStatistics);

export default router;
