const aedes = require('aedes')()
const ws = require('websocket-stream')
const http = require('http')
const net = require('net')

// MQTT over TCP
const server = net.createServer(aedes.handle)
server.listen(1883, function () {
  console.log('MQTT server listening on port 1883')
})

// MQTT over WebSocket
const httpServer = http.createServer()
ws.createServer({ server: httpServer }, aedes.handle)
httpServer.listen(8080, function () {
  console.log('MQTT over WebSocket server listening on port 8080')
})

// Log connections and messages
aedes.on('client', function (client) {
  console.log('Client connected:', client.id)
})

aedes.on('clientDisconnect', function (client) {
  console.log('Client disconnected:', client.id)
})

aedes.on('publish', function (packet, client) {
  if (client) {
    console.log('Message from', client.id, ':', packet.payload.toString(), 'on topic', packet.topic)
  }
})
