import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Id is required",
        },
        { status: 400 },
      );
    }
    const todo = await prisma.todo.findUnique({
      where: {
        id,
      },
    });
    if (!todo) {
      return NextResponse.json(
        {
          success: false,
          message: "Todo not found",
        },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: todo });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch todo",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Id is required",
        },
        { status: 400 },
      );
    }

    const result = await prisma.todo.deleteMany({
      where: { id },
    });

    if (result.count === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Todo not found",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Todo deleted",
    });
  } catch (error) {
    console.error("Failed to delete todo", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete todo",
      },
      { status: 500 },
    );
  }
}
