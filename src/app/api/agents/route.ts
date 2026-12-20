
import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(): Promise<NextResponse> {
  return new Promise<NextResponse>((resolve) => {
    db.all("SELECT * FROM agents", (error, rows) => {
      if (error) {
        resolve(
          NextResponse.json(
            { error: "Could not fetch agents" },
            { status: 500 }
          )
        );
        return;
      }

      const agents = rows.map((row: any) => ({
        ...row,
        skills: JSON.parse(row.skills),
      }));

      resolve(NextResponse.json(agents));
    });
  });
}
