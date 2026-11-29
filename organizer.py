from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import mimetypes
import webbrowser


ROOT = Path(__file__).resolve().parent
ALLOWED_FILES = {
    "/": "index.html",
    "/index.html": "index.html",
    "/app.css": "app.css",
    "/app.js": "app.js",
}


class OrganizerHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self._send_allowed_file(send_body=True)

    def do_HEAD(self):
        self._send_allowed_file(send_body=False)

    def _send_allowed_file(self, send_body):
        relative_path = ALLOWED_FILES.get(urlsplit(self.path).path)
        if relative_path is None:
            self.send_error(404)
            return

        content = (ROOT / relative_path).read_bytes()
        content_type = mimetypes.guess_type(relative_path)[0] or "application/octet-stream"
        if content_type.startswith("text/") or content_type in ("application/javascript",):
            content_type += "; charset=utf-8"

        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; connect-src 'none'; script-src 'self'; style-src 'self'; "
            "img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
        )
        self.send_header("Referrer-Policy", "no-referrer")
        self.end_headers()
        if send_body:
            self.wfile.write(content)

    def log_message(self, format_string, *args):
        print("Local Organizer: " + format_string % args)


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), OrganizerHandler)
    address, port = server.server_address
    url = f"http://{address}:{port}/"
    print(f"Local Organizer is running at {url}")
    print("Only this computer can connect. Press Ctrl+C to stop.")
    webbrowser.open(url)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nLocal Organizer stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
