
import db from "./db";
import fs from "fs";
import path from "path";

const seedPath = path.join(process.cwd(), "data", "seed.json");

export function initializeDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    // Create the agents and requests tables
    db.serialize(() => {
      db.run(`
        CREATE TABLE IF NOT EXISTS agents (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          skills TEXT NOT NULL,
          capacityPoints INTEGER NOT NULL
        )
      `);

      db.run(`
        CREATE TABLE IF NOT EXISTS requests (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          priority INTEGER NOT NULL,
          createdAt TEXT NOT NULL,
          skill TEXT NOT NULL,
          effortPoints INTEGER NOT NULL,
          assignedAgentId TEXT,
          unassignedReason TEXT
        )
      `, (error) => {
        if (error) {
          reject(error);
          return;
        }

        // Check whether seed data has already been inserted
        db.get(
          "SELECT COUNT(*) AS count FROM agents",
          (error, result: { count: number }) => {
            if (error) {
              reject(error);
              return;
            }

            if (result.count > 0) {
              resolve();
              return;
            }

            // Read the supplied JSON file
            const seedData = JSON.parse(
              fs.readFileSync(seedPath, "utf-8")
            );

            db.serialize(() => {
              db.run("BEGIN TRANSACTION");

              const agentStatement = db.prepare(`
                INSERT INTO agents (id, name, skills, capacityPoints)
                VALUES (?, ?, ?, ?)
              `);

              for (const agent of seedData.agents) {
                agentStatement.run(
                  agent.id,
                  agent.name,
                  JSON.stringify(agent.skills),
                  agent.capacityPoints
                );
              }

              agentStatement.finalize();

              const requestStatement = db.prepare(`
                INSERT INTO requests (
                  id, title, priority, createdAt,
                  skill, effortPoints, assignedAgentId,
                  unassignedReason
                )
                VALUES (?, ?, ?, ?, ?, ?, NULL, NULL)
              `);

              for (const request of seedData.requests) {
                requestStatement.run(
                  request.id,
                  request.title,
                  request.priority,
                  request.createdAt,
                  request.skill,
                  request.effortPoints
                );
              }

              requestStatement.finalize((error) => {
                if (error) {
                  db.run("ROLLBACK");
                  reject(error);
                  return;
                }

                db.run("COMMIT", (error) => {
                  if (error) {
                    reject(error);
                  } else {
                    console.log("Seed data inserted successfully");
                    resolve();
                  }
                });
              });
            });
          }
        );
      });
    });
  });
}
