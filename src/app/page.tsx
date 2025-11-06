"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ModeToggle } from "@/components/mode-toggle"
import mqtt from "mqtt"

export default function Home() {
  const [protocol, setProtocol] = useState("http")
  const [url, setUrl] = useState("")
  const [mqttHost, setMqttHost] = useState("")
  const [mqttTopic, setMqttTopic] = useState("")
  const [isAlarmOn, setIsAlarmOn] = useState(false)
  const [status, setStatus] = useState("")
  const [mqttClient, setMqttClient] = useState<any>(null)

  useEffect(() => {
    if (protocol === "mqtt" && mqttHost) {
      const client = mqtt.connect(mqttHost)
      client.on('connect', () => {
        setStatus("Connected to MQTT")
        setMqttClient(client)
      })
      client.on('error', (err) => {
        setStatus("MQTT connection error")
        console.error(err)
      })
      return () => {
        if (client) client.end()
      }
    } else {
      if (mqttClient) {
        mqttClient.end()
        setMqttClient(null)
      }
    }
  }, [protocol, mqttHost])

  const handleToggleAlarm = async () => {
    const desiredStatus = isAlarmOn ? "off" : "on"
    setStatus(`Sending ${desiredStatus} command...`)

    if (protocol === "http") {
      try {
        let requestUrl = url
        try {
          const parsedUrl = new URL(url)
          parsedUrl.searchParams.set("status", desiredStatus)
          requestUrl = parsedUrl.toString()
        } catch (parseError) {
          requestUrl = `${url}${url.includes("?") ? "&" : "?"}status=${desiredStatus}`
        }

        const response = await fetch(requestUrl, { method: "GET" })
        if (response.ok) {
          let resolvedStatus = desiredStatus
          try {
            const data = await response.json()
            if (data?.status === "on" || data?.status === "off") {
              resolvedStatus = data.status
            }
          } catch {
            // Ignore JSON parse errors if the API returns no body
          }

          setIsAlarmOn(resolvedStatus === "on")
          setStatus(`Alarm ${resolvedStatus === "on" ? "activated" : "deactivated"} successfully`)
        } else {
          setStatus(`Failed to send command (HTTP ${response.status})`)
        }
      } catch (error) {
        console.error(error)
        setStatus("Error sending command")
      }
    } else if (protocol === "mqtt") {
      if (mqttClient && mqttTopic) {
        mqttClient.publish(mqttTopic, JSON.stringify({ status: desiredStatus }))
        setIsAlarmOn(desiredStatus === "on")
        setStatus(`Published ${desiredStatus} to MQTT topic`)
      } else {
        setStatus("MQTT not connected or topic not set")
      }
    }
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="container mx-auto max-w-md">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Alarm Control</h1>
          <ModeToggle />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Configure Connection</CardTitle>
            <CardDescription>
              Set up the connection to your alarm system.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Protocol</label>
              <Select value={protocol} onValueChange={setProtocol}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="http">HTTP</SelectItem>
                  <SelectItem value="mqtt">MQTT</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {protocol === "http" ? (
              <div>
                <label className="block text-sm font-medium mb-1">HTTP URL</label>
                <Input
                  placeholder="https://your-server.com/api/set-status"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>
            ) : (
              <div className="space-y-2">
                <div>
                  <label className="block text-sm font-medium mb-1">MQTT Host</label>
                  <Input
                    placeholder="mqtt.example.com"
                    value={mqttHost}
                    onChange={(e) => setMqttHost(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">MQTT Topic</label>
                  <Input
                    placeholder="alarm/control"
                    value={mqttTopic}
                    onChange={(e) => setMqttTopic(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="pt-4">
              <Button
                onClick={handleToggleAlarm}
                className={`w-full ${isAlarmOn ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}`}
                disabled={(protocol === "http" && !url) || (protocol === "mqtt" && (!mqttHost || !mqttTopic))}
              >
                {isAlarmOn ? "Turn Off Alarm" : "Turn On Alarm"}
              </Button>
            </div>

            {status && (
              <div className="text-sm text-muted-foreground text-center">
                {status}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
