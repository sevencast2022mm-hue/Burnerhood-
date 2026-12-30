from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import os

ROOT = os.path.dirname(os.path.abspath(__file__))

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

if __name__ == "__main__":
    os.chdir(ROOT)
    server = ThreadingHTTPServer(("0.0.0.0", 8000), partial(Handler))
    print("Burnerhood is running at http://localhost:8000")
    server.serve_forever()
