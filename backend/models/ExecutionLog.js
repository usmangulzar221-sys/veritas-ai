import mongoose from 'mongoose';

const executionLogSchema = new mongoose.Schema({
  workflow: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workflow',
    required: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  n8nExecutionId: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['success', 'error', 'running', 'waiting', 'canceled'],
    required: true,
    index: true
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date
  },
  executionTime: {
    type: Number // in milliseconds
  },
  mode: {
    type: String,
    enum: ['manual', 'webhook', 'scheduled', 'trigger'],
    required: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed
  },
  error: {
    message: String,
    stack: String,
    node: String
  },
  inputData: {
    type: mongoose.Schema.Types.Mixed
  },
  outputData: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Indexes for performance
executionLogSchema.index({ workflow: 1, createdAt: -1 });
executionLogSchema.index({ user: 1, createdAt: -1 });
executionLogSchema.index({ status: 1, createdAt: -1 });
executionLogSchema.index({ startTime: -1 });

// TTL index to auto-delete old logs after 90 days
executionLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });

const ExecutionLog = mongoose.model('ExecutionLog', executionLogSchema);

export default ExecutionLog;
