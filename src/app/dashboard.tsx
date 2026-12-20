
"use client";

import { useEffect, useState } from "react";

interface Agent {
  id: string;
  name: string;
  skills: string[];
  capacityPoints: number;
}

interface Request {
  id: string;
  title: string;
  priority: number;
  createdAt: string;
  skill: string;
  effortPoints: number;
  assignedAgentId: string | null;
  unassignedReason: string | null;
}

export default function Dashboard() {

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("1");
  const [skill, setSkill] = useState("api");
  const [effortPoints, setEffortPoints] = useState("1");
  const [saving, setSaving] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assignmentFilter, setAssignmentFilter] = useState("all");

  async function loadData() {
    try {
      await fetch("/api/init");

      const agentResponse = await fetch("/api/agents");
      const requestResponse = await fetch("/api/requests");

      if (!agentResponse.ok || !requestResponse.ok) {
        throw new Error("Could not load dashboard data");
      }

      const agentData = await agentResponse.json();
      const requestData = await requestResponse.json();

      setAgents(agentData);
      setRequests(requestData);
    } catch {
      setMessage("Could not load data. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function runAssignment() {
    setMessage("Running assignment...");

    try {
      const response = await fetch("/api/assignments/run", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Assignment failed");
      }

      setMessage(
        `Assignment completed! ${data.assignedCount} requests assigned.`
      );

      await loadData();
    } catch {
      setMessage("Something went wrong while assigning requests.");
    }
  }

  async function createRequest(event: React.FormEvent) {
  event.preventDefault();

  setSaving(true);
  setMessage("");

  try {
    const response = await fetch("/api/requests", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        priority: Number(priority),
        skill,
        effortPoints: Number(effortPoints),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "Could not create request");
      return;
    }

    setMessage("Request created successfully!");

    setTitle("");
    setPriority("1");
    setSkill("api");
    setEffortPoints("1");

    await loadData();
  } catch {
    setMessage("Something went wrong while creating the request.");
  } finally {
    setSaving(false);
  }
}

  const filteredRequests = requests.filter((request) => {
    const matchesPriority =
      priorityFilter === "all" ||
      request.priority.toString() === priorityFilter;

    const matchesAssignment =
      assignmentFilter === "all" ||
      (assignmentFilter === "assigned" && request.assignedAgentId) ||
      (assignmentFilter === "unassigned" && !request.assignedAgentId);

    return matchesPriority && matchesAssignment;
  });

  if (loading) {
    return <main className="p-8">Loading dashboard...</main>;
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6 text-gray-900">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-3xl font-bold">Ops Queue</h1>
        <p className="mb-6 text-gray-600">
          Manage and assign operational requests.
        </p>

        {message && (
          <p className="mb-4 rounded bg-blue-100 p-3 text-blue-800">
            {message}
          </p>
        )}

        <section className="mb-8 rounded-lg bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">Create New Request</h2>

            <form onSubmit={createRequest} className="grid gap-4 sm:grid-cols-2">

                <input
                type="text"
                placeholder="Request title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                minLength={3}
                maxLength={120}
                required
                className="rounded border p-2"
                />

                <select
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
                className="rounded border p-2"
                >
                <option value="1">Priority 1 - High</option>
                <option value="2">Priority 2 - Medium</option>
                <option value="3">Priority 3 - Low</option>
                </select>

                <select
                value={skill}
                onChange={(event) => setSkill(event.target.value)}
                className="rounded border p-2"
                >
                <option value="api">API</option>
                <option value="ui">UI</option>
                <option value="data">Data</option>
                <option value="security">Security</option>
                </select>

                <select
                value={effortPoints}
                onChange={(event) => setEffortPoints(event.target.value)}
                className="rounded border p-2"
                >
                <option value="1">1 Effort Point</option>
                <option value="2">2 Effort Points</option>
                <option value="3">3 Effort Points</option>
                <option value="4">4 Effort Points</option>
                <option value="5">5 Effort Points</option>
                </select>

                <button
                type="submit"
                disabled={saving}
                className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                >
                {saving ? "Creating..." : "Create Request"}
                </button>

            </form>
            </section>

        <section className="mb-8">
          <h2 className="mb-4 text-xl font-semibold">Agents</h2>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {agents.map((agent) => {
              const usedCapacity = requests
                .filter((request) => request.assignedAgentId === agent.id)
                .reduce(
                  (total, request) => total + request.effortPoints,
                  0
                );

              const remaining = agent.capacityPoints - usedCapacity;

              return (
                <div
                  key={agent.id}
                  className="rounded-lg bg-white p-4 shadow-sm"
                >
                  <h3 className="font-semibold">
                    {agent.name} ({agent.id})
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    Skills: {agent.skills.join(", ")}
                  </p>

                  <p className="mt-2 text-sm">
                    Capacity: {remaining} / {agent.capacityPoints} remaining
                  </p>

                  <div className="mt-2 h-2 rounded bg-gray-200">
                    <div
                      className="h-2 rounded bg-blue-500"
                      style={{
                        width: `${
                          (usedCapacity / agent.capacityPoints) * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">Requests</h2>

          <button
            onClick={runAssignment}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Run Assignment
          </button>
        </section>

        <div className="mb-4 flex flex-wrap gap-4">
          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
            className="rounded border bg-white p-2"
          >
            <option value="all">All priorities</option>
            <option value="1">Priority 1</option>
            <option value="2">Priority 2</option>
            <option value="3">Priority 3</option>
          </select>

          <select
            value={assignmentFilter}
            onChange={(event) => setAssignmentFilter(event.target.value)}
            className="rounded border bg-white p-2"
          >
            <option value="all">All requests</option>
            <option value="assigned">Assigned</option>
            <option value="unassigned">Unassigned</option>
          </select>
        </div>

        <div className="space-y-3">
          {filteredRequests.map((request) => (
            <div
              key={request.id}
              className="rounded-lg bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{request.title}</h3>
                  <p className="mt-1 text-sm text-gray-600">
                    {request.id} · {request.skill} · {request.effortPoints} points
                  </p>
                </div>

                <div className="text-sm">
                  <p>Priority: {request.priority}</p>

                  {request.assignedAgentId ? (
                    <p className="font-medium text-green-700">
                      Assigned to {request.assignedAgentId}
                    </p>
                  ) : (
                    <p className="font-medium text-red-700">
                      Unassigned: {request.unassignedReason || "Pending"}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}

          {filteredRequests.length === 0 && (
            <p className="rounded-lg bg-white p-6 text-center text-gray-500">
              No requests found.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
