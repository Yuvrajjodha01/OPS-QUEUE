export interface Agent {
  id: string;
  name: string;
  skills: string[];
  capacityPoints: number;
}

export interface Request {
  id: string;
  title: string;
  priority: number;
  createdAt: string;
  skill: string;
  effortPoints: number;
  assignedAgentId?: string | null;
  unassignedReason?: string | null;
}