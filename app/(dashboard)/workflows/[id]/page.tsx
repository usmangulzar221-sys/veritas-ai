"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { WorkflowBuilder } from "@/components/workflow/workflow-builder";
import { Button } from "@/components/ui/button";

export default function WorkflowEditorPage() {
  const router = useRouter();
  const params = useParams();
  const workflowId = params.id as string;
  const [user, setUser] = useState<any>(null);
  const [workflow, setWorkflow] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    fetchWorkflow(parsedUser.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, workflowId]);

  const fetchWorkflow = async (userId: string) => {
    try {
      const response = await fetch(`/api/workflows/${workflowId}`, {
        headers: {
          "x-user-id": userId,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setWorkflow(data.data);
      } else {
        router.push("/workflows");
      }
    } catch (error) {
      console.error("Failed to fetch workflow:", error);
      router.push("/workflows");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (nodes: any[], edges: any[]) => {
    if (!user) return;

    try {
      const response = await fetch(`/api/workflows/${workflowId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": user.id,
        },
        body: JSON.stringify({
          nodes,
          edges,
        }),
      });

      if (response.ok) {
        alert("Workflow saved successfully!");
      }
    } catch (error) {
      console.error("Failed to save workflow:", error);
      alert("Failed to save workflow");
    }
  };

  const handleExecute = async () => {
    if (!user) return;

    setExecuting(true);

    try {
      const response = await fetch(`/api/workflows/${workflowId}/execute`, {
        method: "POST",
        headers: {
          "x-user-id": user.id,
        },
      });

      if (response.ok) {
        alert("Workflow execution started! Check the logs for details.");
      }
    } catch (error) {
      console.error("Failed to execute workflow:", error);
      alert("Failed to execute workflow");
    } finally {
      setExecuting(false);
    }
  };

  if (loading || !workflow) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50">
        <DashboardNav />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <div className="text-center">
            <div className="h-12 w-12 rounded-full gradient-primary animate-pulse mx-auto mb-4" />
            <p className="text-muted-foreground">Loading workflow...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      <DashboardNav />

      {/* Workflow Header */}
      <div className="border-b bg-background px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{workflow.name}</h1>
            <p className="text-sm text-muted-foreground">
              {workflow.description || "No description"}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              onClick={() => router.push("/workflows")}
            >
              Back to Workflows
            </Button>
            <Button
              onClick={handleExecute}
              disabled={executing}
              className="gradient-secondary border-0"
            >
              {executing ? "Executing..." : "Execute Workflow"}
            </Button>
          </div>
        </div>
      </div>

      {/* Workflow Builder */}
      <div className="flex-1 overflow-hidden">
        <WorkflowBuilder
          workflowId={workflowId}
          initialData={{
            nodes: workflow.nodes || [],
            edges: workflow.edges || [],
          }}
          onSave={handleSave}
        />
      </div>
    </div>
  );
}
