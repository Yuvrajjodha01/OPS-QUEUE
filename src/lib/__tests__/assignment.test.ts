
import { describe, it, expect } from "vitest";
import { assignRequests } from "../assignment";
import { Agent, Request } from "../../types";

const agents: Agent[] = [
  {
    id: "A1",
    name: "Anika",
    skills: ["api", "ui"],
    capacityPoints: 4,
  },
  {
    id: "A2",
    name: "Dev",
    skills: ["api", "data"],
    capacityPoints: 5,
  },
  {
    id: "A3",
    name: "Mira",
    skills: ["ui", "data"],
    capacityPoints: 3,
  },
];

function createRequest(
  id: string,
  skill: string,
  effortPoints: number
): Request {
  return {
    id,
    title: "Test request",
    priority: 1,
    createdAt: "2026-11-10T09:00:00Z",
    skill,
    effortPoints,
    assignedAgentId: null,
    unassignedReason: null,
  };
}

describe("Assignment logic", () => {
  it("should leave a request unassigned if no agent has the skill", () => {
    const requests = [
      createRequest("R101", "security", 1),
    ];

    const result = assignRequests(agents, requests);

    expect(result.assignedCount).toBe(0);
    expect(result.unassignedIds).toContain("R101");
    expect(result.updatedRequests[0].unassignedReason)
      .toBe("no_matching_skill");
  });

  it("should leave a request unassigned if agents do not have enough capacity", () => {
    const smallAgents: Agent[] = [
      {
        id: "A1",
        name: "Anika",
        skills: ["api"],
        capacityPoints: 2,
      },
    ];

    const requests = [
      createRequest("R102", "api", 3),
    ];

    const result = assignRequests(smallAgents, requests);

    expect(result.assignedCount).toBe(0);
    expect(result.unassignedIds).toContain("R102");
    expect(result.updatedRequests[0].unassignedReason)
      .toBe("no_capacity");
  });

  it("should choose the agent with the greatest remaining capacity", () => {
    const tieAgents: Agent[] = [
      {
        id: "A1",
        name: "Anika",
        skills: ["api"],
        capacityPoints: 4,
      },
      {
        id: "A2",
        name: "Dev",
        skills: ["api"],
        capacityPoints: 4,
      },
    ];

    const requests = [
      createRequest("R103", "api", 2),
    ];

    const result = assignRequests(tieAgents, requests);

    // Both agents have 2 points remaining, so choose A1
    expect(result.updatedRequests[0].assignedAgentId).toBe("A1");
  });

  it("should not change existing assignments when run again", () => {
    const requests = [
      createRequest("R104", "api", 2),
    ];

    const firstRun = assignRequests(agents, requests);

    const secondRun = assignRequests(
      agents,
      firstRun.updatedRequests
    );

    expect(secondRun.assignedCount).toBe(0);
    expect(secondRun.updatedRequests[0].assignedAgentId)
      .toBe(firstRun.updatedRequests[0].assignedAgentId);
    expect(secondRun.unassignedIds).toEqual(
      firstRun.unassignedIds
    );
  });
});
