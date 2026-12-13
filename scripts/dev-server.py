"""Serve the static portfolio with an HTML response for missing page paths."""
from argparse import ArgumentParser
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent


class PortfolioServer(ThreadingHTTPServer):
    # Browsers open several parallel connections per tab for modules and images.
    request_queue_size = 128


class PortfolioHandler(SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        path = urlsplit(self.path).path
        accepts_html = "text/html" in self.headers.get("Accept", "")
        is_page = accepts_html or Path(path).suffix.lower() in ("", ".html")
        if code != HTTPStatus.NOT_FOUND or not is_page:
            return super().send_error(code, message, explain)

        content = (ROOT / "404.html").read_bytes()
        self.send_response(code)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(content)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("port", type=int, nargs="?", default=5173)
    parser.add_argument("--bind", default="127.0.0.1")
    parser.add_argument("--open", action="store_true", help="Open the site in a browser")
    args = parser.parse_args()
    handler = partial(PortfolioHandler, directory=ROOT)
    with PortfolioServer((args.bind, args.port), handler) as server:
        url = f"http://{args.bind}:{server.server_port}/"
        print(url, flush=True)
        if args.open:
            import webbrowser
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
