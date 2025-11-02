"use client";

import { useCallback, useState } from "react";
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
} from "reactflow";
import "reactflow/dist/style.css";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const initialNodes: Node[] = [
  {
    id: "1",
    type: "input",
    data: { label: "Start" },
    position: { x: 250, y: 25 },
  },
];

const nodeTypes = [
  { type: "trigger", label: "Trigger", color: "bg-blue-500" },
  { type: "action", label: "Action", color: "bg-green-500" },
  { type: "condition", label: "Condition", color: "bg-yellow-500" },
  { type: "delay", label: "Delay", color: "bg-purple-500" },
];

interface WorkflowBuilderProps {
  workflowId: string;
  initialData?: {
    nodes: Node[];
    edges: Edge[];
  };
  onSave: (nodes: Node[], edges: Edge[]) => void;
}

export function WorkflowBuilder({ workflowId, initialData, onSave }: WorkflowBuilderProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(
    initialData?.nodes || initialNodes
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialData?.edges || []);
  const [selectedNodeType, setSelectedNodeType] = useState<string | null>(null);

  const onConnect = useCallback(
    (params: Connection | Edge) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const addNode = (type: string, label: string) => {
    const newNode: Node = {
      id: `${nodes.length + 1}`,
      type: "default",
      data: { label: label },
      position: {
        x: Math.random() * 400 + 100,
        y: Math.random() * 400 + 100,
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const handleSave = () => {
    onSave(nodes, edges);
  };

  return (
    <div className="h-full flex">
      {/* Node Palette */}
      <div className="w-64 border-r bg-background p-4 space-y-4">
        <div>
          <h3 className="font-semibold mb-3">Node Types</h3>
          <div className="space-y-2">
            {nodeTypes.map((nodeType) => (
              <Card
                key={nodeType.type}
                className="p-3 cursor-pointer hover:bg-accent transition-colors"
                onClick={() => addNode(nodeType.type, nodeType.label)}
              >
                <div className="flex items-center space-x-3">
                  <div className={`h-8 w-8 rounded ${nodeType.color}`} />
                  <span className="font-medium">{nodeType.label}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t">
          <Button onClick={handleSave} className="w-full gradient-primary border-0">
            Save Workflow
          </Button>
        </div>

        <div className="text-xs text-muted-foreground space-y-1">
          <p>• Drag nodes to reposition</p>
          <p>• Click and drag from node edges to connect</p>
          <p>• Click nodes to configure</p>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
        >
          <Controls />
          <MiniMap />
          <Background gap={12} size={1} />
        </ReactFlow>
      </div>
    </div>
  );
}
