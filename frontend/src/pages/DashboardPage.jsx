import { useQuery } from '@tanstack/react-query';
import { workflowAPI } from '../lib/api';
import {
  Workflow,
  TrendingUp,
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function DashboardPage() {
  const { data: workflows, isLoading } = useQuery({
    queryKey: ['workflows'],
    queryFn: () => workflowAPI.getAll({ limit: 5 }),
  });

  const stats = [
    {
      name: 'Total Workflows',
      value: workflows?.data?.pagination?.totalItems || 0,
      icon: Workflow,
      color: 'bg-blue-500',
      change: '+12%',
    },
    {
      name: 'Active Workflows',
      value: workflows?.data?.workflows?.filter(w => w.status === 'active').length || 0,
      icon: Activity,
      color: 'bg-green-500',
      change: '+8%',
    },
    {
      name: 'Success Rate',
      value: '98.5%',
      icon: CheckCircle2,
      color: 'bg-primary-500',
      change: '+2%',
    },
    {
      name: 'Total Executions',
      value: '12.5K',
      icon: TrendingUp,
      color: 'bg-purple-500',
      change: '+24%',
    },
  ];

  const executionData = [
    { name: 'Mon', executions: 120, success: 118 },
    { name: 'Tue', executions: 145, success: 142 },
    { name: 'Wed', executions: 132, success: 130 },
    { name: 'Thu', executions: 167, success: 164 },
    { name: 'Fri', executions: 189, success: 186 },
    { name: 'Sat', executions: 98, success: 96 },
    { name: 'Sun', executions: 87, success: 85 },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  <p className="text-sm text-green-600 mt-1">{stat.change} from last week</p>
                </div>
                <div className={`${stat.color} h-12 w-12 rounded-lg flex items-center justify-center`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Executions Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Workflow Executions</h3>
            <select className="text-sm border border-gray-300 rounded-lg px-3 py-1">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={executionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#888" fontSize={12} />
              <YAxis stroke="#888" fontSize={12} />
              <Tooltip />
              <Bar dataKey="executions" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Success Rate Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Success Rate Trend</h3>
            <span className="text-sm text-gray-600">Last 7 days</span>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={executionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#888" fontSize={12} />
              <YAxis stroke="#888" fontSize={12} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="success"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: '#10b981', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Workflows */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent Workflows</h3>
          <Link
            to="/dashboard/workflows"
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="space-y-4">
          {workflows?.data?.workflows?.slice(0, 5).map((workflow) => (
            <div
              key={workflow._id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50/50 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-primary-100 flex items-center justify-center">
                  <Workflow className="h-5 w-5 text-primary-600" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{workflow.name}</h4>
                  <p className="text-sm text-gray-500">{workflow.description || 'No description'}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className={`badge ${
                    workflow.status === 'active' ? 'badge-success' :
                    workflow.status === 'error' ? 'badge-error' :
                    'badge-info'
                  }`}>
                    {workflow.status}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {workflow.statistics?.executionCount || 0} executions
                  </p>
                </div>
                <Link
                  to={`/dashboard/workflows/${workflow._id}`}
                  className="text-primary-600 hover:text-primary-700"
                >
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </div>
            </div>
          ))}

          {(!workflows?.data?.workflows || workflows.data.workflows.length === 0) && (
            <div className="text-center py-12">
              <Workflow className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No workflows yet</h3>
              <p className="text-gray-500 mb-6">Create your first workflow to get started</p>
              <Link to="/dashboard/workflows" className="btn btn-primary">
                Create Workflow
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
          <Workflow className="h-10 w-10 text-primary-600 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Create Workflow</h3>
          <p className="text-sm text-gray-600">Build a new automation workflow from scratch</p>
        </div>
        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
          <Clock className="h-10 w-10 text-green-600 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">View Templates</h3>
          <p className="text-sm text-gray-600">Start with pre-built workflow templates</p>
        </div>
        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
          <Activity className="h-10 w-10 text-purple-600 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Execution Logs</h3>
          <p className="text-sm text-gray-600">Monitor and debug workflow executions</p>
        </div>
      </div>
    </div>
  );
}
