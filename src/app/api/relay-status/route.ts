import { NextResponse } from "next/server"

type AlarmStatus = "on" | "off"

const DEFAULT_STATUS: AlarmStatus = "off"
const alarmStates = new Map<string, AlarmStatus>()
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders })
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const deviceId = searchParams.get("device")?.trim() || "default"
  const requestedStatus = searchParams.get("status")?.trim()?.toLowerCase()

  if (requestedStatus === "on" || requestedStatus === "off") {
    alarmStates.set(deviceId, requestedStatus)
  }

  const currentStatus = alarmStates.get(deviceId) ?? DEFAULT_STATUS

  return NextResponse.json(
    {
      device: deviceId,
      status: currentStatus,
    },
    {
      headers: corsHeaders,
    }
  )
}
