"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { getDaysRemaining } from "@/lib/utils";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [trialDays, setTrialDays] = useState<number | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);

    if (parsedUser.trialEndsAt) {
      const days = getDaysRemaining(parsedUser.trialEndsAt);
      setTrialDays(days);
    }

    // Fetch workflows
    fetchWorkflows(parsedUser.id);
  }, [router]);

  const fetchWorkflows = async (userId: string) => {
    try {
      const response = await fetch("/api/workflows", {
        headers: {
          "x-user-id": userId,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setWorkflows(data.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch workflows:", error);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50">
      <DashboardNav />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Trial Banner */}
        {trialDays !== null && trialDays > 0 && user.subscriptionStatus === "trial" && (
          <div className="mb-8 p-4 rounded-lg gradient-primary text-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg">
                  {trialDays} days left in your free trial
                </h3>
                <p className="text-sm opacity-90">
                  Upgrade now to continue using FlowMaster after your trial ends
                </p>
              </div>
              <Button variant="secondary">Upgrade Now</Button>
            </div>
          </div>
        )}

        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, {user.name || "User"}!
          </h1>
          <p className="text-muted-foreground text-lg">
            Here&apos;s what&apos;s happening with your workflows today
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardDescription>Total Workflows</CardDescription>
              <CardTitle className="text-4xl">{workflows.length}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Active Workflows</CardDescription>
              <CardTitle className="text-4xl">
                {workflows.filter((w) => w.status === "active").length}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Executions Today</CardDescription>
              <CardTitle className="text-4xl">0</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Recent Workflows */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Workflows</CardTitle>
                <CardDescription>Your latest workflow automations</CardDescription>
              </div>
              <Link href="/workflows">
                <Button>Create Workflow</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {workflows.length === 0 ? (
              <div className="text-center py-12">
                <div className="h-16 w-16 rounded-full gradient-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No workflows yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first workflow to get started with automation
                </p>
                <Link href="/workflows">
                  <Button>Create Your First Workflow</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {workflows.slice(0, 5).map((workflow) => (
                  <div
                    key={workflow.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                  >
                    <div>
                      <h4 className="font-semibold">{workflow.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {workflow.description || "No description"}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span
                        className={cn(
                          "px-3 py-1 rounded-full text-xs font-medium",
                          workflow.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        )}
                      >
                        {workflow.status}
                      </span>
                      <Link href={`/workflows/${workflow.id}`}>
                        <Button variant="ghost" size="sm">
                          Edit
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(" ");
}
