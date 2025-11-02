import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workflowAPI } from '../lib/api';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Workflow,
  Plus,
  Search,
  Filter,
  Play,
  Pause,
  Trash2,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';

export default function WorkflowsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['workflows', searchQuery, statusFilter],
    queryFn: () => workflowAPI.getAll({
      search: searchQuery || undefined,
      status: statusFilter !== 'all' ? statusFilter : undefined,
      limit: 20,
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => workflowAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['workflows']);
      toast.success('Workflow deleted successfully');
    },
  });

  const activateMutation = useMutation({
    mutationFn: (id) => workflowAPI.activate(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['workflows']);
      toast.success('Workflow activated');
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: (id) => workflowAPI.deactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['workflows']);
      toast.success('Workflow deactivated');
    },
  });

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  const workflows = data?.data?.workflows || [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workflows</h1>
          <p className="text-gray-600 mt-1">Manage and monitor your automation workflows</p>
        </div>
        <Link to="/dashboard/workflows/new" className="btn btn-primary flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Create Workflow
        </Link>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search workflows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10 w-full"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input w-auto"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="error">Error</option>
              <option value="paused">Paused</option>
            </select>
            <button className="btn btn-secondary flex items-center gap-2">
              <Filter className="h-5 w-5" />
              More Filters
            </button>
          </div>
        </div>
      </div>

      {/* Workflows List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="loading-spinner" />
        </div>
      ) : workflows.length === 0 ? (
        <div className="card text-center py-12">
          <Workflow className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No workflows found</h3>
          <p className="text-gray-600 mb-6">
            {searchQuery || statusFilter !== 'all'
              ? 'Try adjusting your filters'
              : 'Create your first workflow to get started'
            }
          </p>
          {!searchQuery && statusFilter === 'all' && (
            <Link to="/dashboard/workflows/new" className="btn btn-primary">
              Create Your First Workflow
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {workflows.map((workflow) => (
            <div key={workflow._id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className={`
                    h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0
                    ${workflow.status === 'active' ? 'bg-green-100' :
                      workflow.status === 'error' ? 'bg-red-100' :
                      'bg-gray-100'}
                  `}>
                    <Workflow className={`h-6 w-6 ${
                      workflow.status === 'active' ? 'text-green-600' :
                      workflow.status === 'error' ? 'text-red-600' :
                      'text-gray-600'
                    }`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Link
                        to={`/dashboard/workflows/${workflow._id}`}
                        className="text-lg font-semibold text-gray-900 hover:text-primary-600"
                      >
                        {workflow.name}
                      </Link>
                      <span className={`badge ${
                        workflow.status === 'active' ? 'badge-success' :
                        workflow.status === 'error' ? 'badge-error' :
                        workflow.status === 'paused' ? 'badge-warning' :
                        'badge-info'
                      }`}>
                        {workflow.status}
                      </span>
                    </div>

                    <p className="text-gray-600 text-sm mb-3">
                      {workflow.description || 'No description provided'}
                    </p>

                    <div className="flex items-center gap-6 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <span>{workflow.statistics?.successCount || 0} successful</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <XCircle className="h-4 w-4 text-red-600" />
                        <span>{workflow.statistics?.errorCount || 0} errors</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>Updated {new Date(workflow.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {workflow.tags && workflow.tags.length > 0 && (
                      <div className="flex gap-2 mt-3">
                        {workflow.tags.map((tag, idx) => (
                          <span key={idx} className="badge badge-info text-xs">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  {workflow.status === 'active' ? (
                    <button
                      onClick={() => deactivateMutation.mutate(workflow._id)}
                      className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-gray-900"
                      title="Deactivate"
                    >
                      <Pause className="h-5 w-5" />
                    </button>
                  ) : (
                    <button
                      onClick={() => activateMutation.mutate(workflow._id)}
                      className="p-2 rounded-lg hover:bg-green-50 text-green-600 hover:text-green-700"
                      title="Activate"
                    >
                      <Play className="h-5 w-5" />
                    </button>
                  )}

                  <Link
                    to={`/dashboard/workflows/${workflow._id}`}
                    className="btn btn-secondary py-2"
                  >
                    View Details
                  </Link>

                  <button
                    onClick={() => handleDelete(workflow._id, workflow.name)}
                    className="p-2 rounded-lg hover:bg-red-50 text-red-600 hover:text-red-700"
                    title="Delete"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
