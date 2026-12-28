import http.server,os,sys
os.chdir(sys.argv[1])
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(s):
        s.send_header('Content-Security-Policy',"default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src data: blob: 'self'; font-src data: 'self'; connect-src 'self'; media-src data: blob:; worker-src blob:");super().end_headers()
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer(('',int(sys.argv[2])),H).serve_forever()
