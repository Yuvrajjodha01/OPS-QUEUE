
import { NextResponse } from "next/server";
import { initializeDatabase } from "@/lib/initDb";


export async function GET() {
  try {
    await initializeDatabase();

    return NextResponse.json({
      message: "Database initialized successfully",
    });
  } catch (error) {
    console.error("Database initialization error:", error);

    return NextResponse.json(
      { error: "Could not initialize database" },
      { status: 500 }
    );
  }
}
