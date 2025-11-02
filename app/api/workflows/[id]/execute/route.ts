import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = request.headers.get("x-user-id");
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const workflow = await prisma.workflow.findFirst({
      where: {
        id: params.id,
        userId,
      },
    });

    if (!workflow) {
      return NextResponse.json(
        { success: false, error: "Workflow not found" },
        { status: 404 }
      );
    }

    const execution = await prisma.workflowExecution.create({
      data: {
        workflowId: params.id,
        status: "running",
        logs: [
          {
            timestamp: new Date().toISOString(),
            message: "Workflow execution started",
            level: "info",
          },
        ],
      },
    });

    // Simulate workflow execution
    setTimeout(async () => {
      try {
        const nodes = workflow.nodes as any[];
        const logs = [
          {
            timestamp: new Date().toISOString(),
            message: "Workflow execution started",
            level: "info",
          },
        ];

        for (const node of nodes) {
          logs.push({
            timestamp: new Date().toISOString(),
            message: `Executing node: ${node.data?.label || node.id}`,
            level: "info",
          });
        }

        logs.push({
          timestamp: new Date().toISOString(),
          message: "Workflow execution completed successfully",
          level: "success",
        });

        await prisma.workflowExecution.update({
          where: { id: execution.id },
          data: {
            status: "completed",
            completedAt: new Date(),
            logs,
          },
        });
      } catch (error: any) {
        await prisma.workflowExecution.update({
          where: { id: execution.id },
          data: {
            status: "failed",
            completedAt: new Date(),
            error: error.message,
          },
        });
      }
    }, 2000);

    return NextResponse.json({
      success: true,
      message: "Workflow execution started",
      data: execution,
    });
  } catch (error: any) {
    console.error("Execute workflow error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
