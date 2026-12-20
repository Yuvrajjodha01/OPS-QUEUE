
import { NextResponse } from "next/server";
import db from "@/lib/db";
import { initializeDatabase } from "@/lib/initDb";
import { assignRequests } from "@/lib/assignment";
import { Agent, Request } from "@/types";

export async function POST() {
  try {
    await initializeDatabase();

    // Get all agents from the database
    const agents = await new Promise<Agent[]>((resolve, reject) => {
      db.all("SELECT * FROM agents", (error, rows: any[]) => {
        if (error) {
          reject(error);
          return;
        }

        const result = rows.map((row) => ({
          ...row,
          skills: JSON.parse(row.skills),
        }));

        resolve(result);
      });
    });

    // Get all requests from the database
    const requests = await new Promise<Request[]>((resolve, reject) => {
      db.all("SELECT * FROM requests", (error, rows: any[]) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(rows);
      });
    });

    // Run our assignment algorithm
    const result = assignRequests(agents, requests);

    // Save the results in SQLite
    await new Promise<void>((resolve, reject) => {
      db.serialize(() => {
        db.run("BEGIN TRANSACTION", (error) => {
          if (error) {
            reject(error);
            return;
          }

          const statement = db.prepare(`
            UPDATE requests
            SET assignedAgentId = ?, unassignedReason = ?
            WHERE id = ? AND assignedAgentId IS NULL
          `);

          for (const request of result.updatedRequests) {
            const originalRequest = requests.find(
              (item) => item.id === request.id
            );

            if (originalRequest && !originalRequest.assignedAgentId) {
              statement.run(
                request.assignedAgentId ?? null,
                request.unassignedReason ?? null,
                request.id
              );
            }
          }

          statement.finalize((finalizeError) => {
            if (finalizeError) {
              db.run("ROLLBACK");
              reject(finalizeError);
              return;
            }

            db.run("COMMIT", (commitError) => {
              if (commitError) {
                db.run("ROLLBACK");
                reject(commitError);
                return;
              }

              resolve();
            });
          });
        });
      });
    });

    return NextResponse.json({
      message: "Assignment completed successfully",
      assignedCount: result.assignedCount,
      unassignedIds: result.unassignedIds,
    });
  } catch (error) {
    console.error("Assignment error:", error);

    return NextResponse.json(
      { error: "Could not run assignments" },
      { status: 500 }
    );
  }
}
