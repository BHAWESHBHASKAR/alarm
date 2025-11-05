# Alarm Control UI

A web interface to control an alarm system via HTTP or MQTT, built with Next.js and shadcn/ui.

## Features

- Control alarm via HTTP POST requests or MQTT publishing
- Dark mode support with theme toggle
- Responsive design

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run the UI

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the interface.

### Testing MQTT

To test the MQTT functionality, start the local MQTT test server:

```bash
npm run mqtt-test
```

This starts an MQTT broker on port 1883 (TCP) and 8080 (WebSocket).

In the UI, select MQTT protocol and use:
- MQTT Host: `ws://localhost:8080`
- MQTT Topic: `alarm/control` (or any topic)

The server will log connections and published messages to the console.

## Usage

1. Choose the protocol (HTTP or MQTT)
2. Enter the required connection details
3. Toggle the alarm on/off

For HTTP, ensure your server accepts POST requests with JSON body `{"status": "on"/"off"}`.

For MQTT, the UI publishes the same JSON to the specified topic.
