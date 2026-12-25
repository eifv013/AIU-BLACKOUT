import http.server,functools
class H(http.server.SimpleHTTPRequestHandler):
  def end_headers(s):
    s.send_header('Content-Security-Policy',"default-src 'none'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' data: blob:; connect-src 'self'; worker-src blob:");super().end_headers()
  def log_message(s,*a):pass
http.server.ThreadingHTTPServer(('',8772),functools.partial(H,directory='art_hv')).serve_forever()
