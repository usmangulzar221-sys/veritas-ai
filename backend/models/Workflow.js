import mongoose from 'mongoose';

const workflowSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Workflow name is required'],
    trim: true,
    maxlength: [100, 'Workflow name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  n8nWorkflowId: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'error', 'paused'],
    default: 'inactive'
  },
  nodes: {
    type: mongoose.Schema.Types.Mixed,
    default: []
  },
  connections: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  settings: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  tags: [{
    type: String,
    trim: true
  }],
  category: {
    type: String,
    enum: ['automation', 'integration', 'data-processing', 'notification', 'custom'],
    default: 'automation'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  webhookUrl: {
    type: String
  },
  statistics: {
    executionCount: {
      type: Number,
      default: 0
    },
    successCount: {
      type: Number,
      default: 0
    },
    errorCount: {
      type: Number,
      default: 0
    },
    lastExecuted: Date,
    averageExecutionTime: Number
  },
  schedule: {
    enabled: {
      type: Boolean,
      default: false
    },
    cronExpression: String,
    timezone: {
      type: String,
      default: 'UTC'
    }
  },
  version: {
    type: Number,
    default: 1
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for execution success rate
workflowSchema.virtual('successRate').get(function() {
  if (this.statistics.executionCount === 0) return 0;
  return (this.statistics.successCount / this.statistics.executionCount * 100).toFixed(2);
});

// Indexes for better query performance
workflowSchema.index({ owner: 1, createdAt: -1 });
workflowSchema.index({ status: 1 });
workflowSchema.index({ tags: 1 });
workflowSchema.index({ n8nWorkflowId: 1 });
workflowSchema.index({ isPublic: 1 });

// Update execution statistics
workflowSchema.methods.recordExecution = async function(success, executionTime) {
  const updates = {
    $inc: {
      'statistics.executionCount': 1,
      [`statistics.${success ? 'successCount' : 'errorCount'}`]: 1
    },
    $set: {
      'statistics.lastExecuted': new Date()
    }
  };

  // Update average execution time
  if (executionTime && success) {
    const currentAvg = this.statistics.averageExecutionTime || 0;
    const currentCount = this.statistics.successCount || 0;
    const newAvg = ((currentAvg * currentCount) + executionTime) / (currentCount + 1);
    updates.$set['statistics.averageExecutionTime'] = newAvg;
  }

  return this.updateOne(updates);
};

const Workflow = mongoose.model('Workflow', workflowSchema);

export default Workflow;
