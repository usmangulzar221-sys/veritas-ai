import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { workflowAPI } from '../lib/api';
import { ArrowLeft, Activity, TrendingUp } from 'lucide-react';

export default function WorkflowDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['workflow', id],
    queryFn: () => workflowAPI.getById(id),
  });

  const workflow = data?.data?.workflow;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
        <ArrowLeft className="h-5 w-5" />
        Back
      </button>

      <div className="card">
        <h1 className="text-2xl font-bold text-gray-900">{workflow?.name}</h1>
        <p className="text-gray-600 mt-2">{workflow?.description}</p>
      </div>
    </div>
  );
}
