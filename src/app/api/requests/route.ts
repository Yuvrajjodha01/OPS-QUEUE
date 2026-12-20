
import { NextResponse } from "next/server";
import db from "@/lib/db";
import { initializeDatabase } from "@/lib/initDb";

export async function GET(): Promise<NextResponse> {
  try {
    await initializeDatabase();

    return new Promise<NextResponse>((resolve) => {
      db.all(
        "SELECT * FROM requests ORDER BY createdAt ASC",
        (error, rows) => {
          if (error) {
            resolve(
              NextResponse.json(
                { error: "Could not fetch requests" },
                { status: 500 }
              )
            );
            return;
          }

          resolve(NextResponse.json(rows));
        }
      );
    });
  } catch {
    return NextResponse.json(
      { error: "Could not initialize database" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await initializeDatabase();

    const body = await request.json();

    const { title, priority, skill, effortPoints } = body;

    // Validate title
    if (
      typeof title !== "string" ||
      title.trim().length < 3 ||
      title.trim().length > 120
    ) {
      return NextResponse.json(
        { error: "Title must be between 3 and 120 characters" },
        { status: 400 }
      );
    }

    // Validate priority
    if (![1, 2, 3].includes(priority)) {
      return NextResponse.json(
        { error: "Priority must be 1, 2, or 3" },
        { status: 400 }
      );
    }

    // Validate skill
    if (!["api", "ui", "data", "security"].includes(skill)) {
      return NextResponse.json(
        { error: "Invalid skill selected" },
        { status: 400 }
      );
    }

    // Validate effort points
    if (
      !Number.isInteger(effortPoints) ||
      effortPoints < 1 ||
      effortPoints > 5
    ) {
      return NextResponse.json(
        { error: "Effort points must be between 1 and 5" },
        { status: 400 }
      );
    }

    // Generate request ID and creation date on the server
    const id = `R${Date.now()}`;
    const createdAt = new Date().toISOString();

    await new Promise<void>((resolve, reject) => {
      db.run(
        `INSERT INTO requests (
          id, title, priority, createdAt, skill, effortPoints,
          assignedAgentId, unassignedReason
        ) VALUES (?, ?, ?, ?, ?, ?, NULL, NULL)`,
        [
          id,
          title.trim(),
          priority,
          createdAt,
          skill,
          effortPoints,
        ],
        (error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        }
      );
    });

    return NextResponse.json(
      {
        message: "Request created successfully",
        request: {
          id,
          title: title.trim(),
          priority,
          createdAt,
          skill,
          effortPoints,
          assignedAgentId: null,
          unassignedReason: null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create request error:", error);

    return NextResponse.json(
      { error: "Could not create request" },
      { status: 500 }
    );
  }
}
