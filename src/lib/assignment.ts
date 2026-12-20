
import { Agent, Request } from "../types";

interface AssignmentResult {
  updatedRequests: Request[];
  assignedCount: number;
  unassignedIds: string[];
}

export function assignRequests(
  agents: Agent[],
  requests: Request[]
): AssignmentResult {

  // Store the remaining capacity of every agent
  const remainingCapacity: { [key: string]: number } = {};

  agents.forEach((agent) => {
    remainingCapacity[agent.id] = agent.capacityPoints;
  });

  // Subtract capacity already used by assigned requests
  requests.forEach((request) => {
    if (request.assignedAgentId) {
      remainingCapacity[request.assignedAgentId] -= request.effortPoints;
    }
  });

  // Copy requests so we don't directly change the original array
  const updatedRequests = requests.map((request) => ({ ...request }));

  // Get only requests that are not assigned yet
  const pendingRequests = updatedRequests
    .filter((request) => !request.assignedAgentId)
    .sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }

      if (a.createdAt !== b.createdAt) {
        return a.createdAt.localeCompare(b.createdAt);
      }

      return a.id.localeCompare(b.id);
    });

  let assignedCount = 0;

  // Process requests one by one
  pendingRequests.forEach((request) => {

    // Find agents who have the required skill
    const skilledAgents = agents.filter((agent) =>
      agent.skills.includes(request.skill)
    );

    if (skilledAgents.length === 0) {
      request.unassignedReason = "no_matching_skill";
      return;
    }

    // Find agents who have enough remaining capacity
    const availableAgents = skilledAgents
      .filter((agent) =>
        remainingCapacity[agent.id] >= request.effortPoints
      )
      .sort((a, b) => {
        const aRemaining =
          remainingCapacity[a.id] - request.effortPoints;

        const bRemaining =
          remainingCapacity[b.id] - request.effortPoints;

        if (aRemaining !== bRemaining) {
          return bRemaining - aRemaining;
        }

        return a.id.localeCompare(b.id);
      });

    if (availableAgents.length === 0) {
      request.unassignedReason = "no_capacity";
      return;
    }

    // Choose the best agent
    const selectedAgent = availableAgents[0];

    // Assign request to agent
    request.assignedAgentId = selectedAgent.id;
    request.unassignedReason = null;

    // Reduce agent's remaining capacity
    remainingCapacity[selectedAgent.id] -= request.effortPoints;

    assignedCount++;
  });

  // Get all requests that are still unassigned
  const unassignedIds = updatedRequests
    .filter((request) => !request.assignedAgentId)
    .map((request) => request.id);

  return {
    updatedRequests,
    assignedCount,
    unassignedIds,
  };
}
