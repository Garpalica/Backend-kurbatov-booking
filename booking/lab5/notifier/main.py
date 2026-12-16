import json
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
import threading
import time
import redis

REDIS_URL = os.getenv("REDIS_URL", "redis://redis:6379/0")


def consume_room_events():
    while True:
        try:
            client = redis.Redis.from_url(
                REDIS_URL,
                decode_responses=True,
                socket_timeout=10,
                socket_connect_timeout=5,
            )
            print(f"[notifier] Listening Redis queue 'room_events' at {REDIS_URL}", flush=True)
            while True:
                item = client.brpop("room_events", timeout=5)
                if item:
                    _, raw = item
                    event = json.loads(raw)
                    print(f"[notifier] Event received: {event}", flush=True)
        except Exception as e:
            print(f"[notifier] Redis error: {e}. Retrying in 3s...", flush=True)
            time.sleep(3)


threading.Thread(target=consume_room_events, daemon=True).start()


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/health':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({'status': 'ok'}).encode('utf-8'))
            return
        self.send_response(404)
        self.end_headers()

    def do_POST(self):
        if self.path == '/notify':
            length = int(self.headers.get('Content-Length', 0))
            raw = self.rfile.read(length).decode('utf-8') if length else '{}'
            try:
                payload = json.loads(raw)
            except json.JSONDecodeError:
                self.send_response(400)
                self.end_headers()
                return

            print(f'[notifier] Новая бронь: {payload}', flush=True)
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({'sent': True}).encode('utf-8'))
            return

        self.send_response(404)
        self.end_headers()


if __name__ == '__main__':
    server = HTTPServer(('0.0.0.0', 8001), Handler)
    print('[notifier] Запущен на порту 8001', flush=True)
    server.serve_forever()
