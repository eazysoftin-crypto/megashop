import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import getAuth from "@/lib/auth/getAuth";

export async function GET(req: NextRequest) {
  try {
    const session = await getAuth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { preferredLanguage: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      language: user.preferredLanguage,
    });
  } catch (error) {
    console.error("Error fetching user language:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { language } = body;

    // Validate language
    if (!language || !["en", "ar"].includes(language)) {
      return NextResponse.json(
        { error: "Invalid language" },
        { status: 400 }
      );
    }

    const updatedUser = await db.user.update({
      where: { id: session.user.id },
      data: { preferredLanguage: language },
      select: { preferredLanguage: true },
    });

    return NextResponse.json({
      language: updatedUser.preferredLanguage,
      message: "Language preference updated successfully",
    });
  } catch (error) {
    console.error("Error updating user language:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
