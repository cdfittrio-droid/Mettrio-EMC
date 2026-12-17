import http.server, functools, os, sys

DIST = sys.argv[1] if len(sys.argv) > 1 else "dist"
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8912

class GHPagesHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.translate_path(self.path.split("?")[0])
        if not os.path.exists(path) or os.path.isdir(path) and not os.path.exists(os.path.join(path, "index.html")):
            # Simulate GH Pages: serve 404.html content but keep walking through SimpleHTTPRequestHandler's logic
            self.path = "/404.html"
        return super().do_GET()

handler = functools.partial(GHPagesHandler, directory=DIST)
with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as httpd:
    httpd.serve_forever()
