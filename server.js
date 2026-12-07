/**
 * Ikoniz Retouch - Production Server Entry Point
 * Designed for cPanel Setup Node.js App (Phusion Passenger / CloudLinux)
 * 
 * Supports dynamic port binding via process.env.PORT (including Unix domain sockets),
 * graceful process lifecycle handling, and robust production error logging.
 */

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

// Force production mode unless explicitly running in development
const dev = process.env.NODE_ENV === 'development';
const hostname = process.env.HOSTNAME || '0.0.0.0';

// cPanel Setup Node.js App assigns a dynamic port or socket via process.env.PORT
const rawPort = process.env.PORT || '3000';
const isSocket = isNaN(rawPort) || rawPort.startsWith('/') || rawPort.startsWith('\\\\');
const port = isSocket ? rawPort : parseInt(rawPort, 10);

const app = next({
  dev,
  hostname: isSocket ? undefined : hostname,
  port: isSocket ? undefined : port,
});
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    const server = createServer(async (req, res) => {
      try {
        const parsedUrl = parse(req.url, true);
        await handle(req, res, parsedUrl);
      } catch (err) {
        console.error('[cPanel Server Error] Failed to handle request:', req.method, req.url, err);
        res.statusCode = 500;
        res.end('Internal Server Error');
      }
    });

    if (isSocket) {
      server.listen(port, () => {
        console.log(`> [Ikoniz Retouch] Production server listening on socket: ${port} (PID: ${process.pid})`);
      });
    } else {
      server.listen(port, hostname, () => {
        console.log(`> [Ikoniz Retouch] Production server listening on http://${hostname}:${port} (PID: ${process.pid})`);
      });
    }

    // Graceful shutdown handling for cPanel / Phusion Passenger process cycling
    const handleShutdown = (signal) => {
      console.log(`> [Ikoniz Retouch] Received ${signal}. Gracefully stopping server...`);
      server.close(() => {
        console.log('> [Ikoniz Retouch] HTTP server stopped cleanly.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => handleShutdown('SIGTERM'));
    process.on('SIGINT', () => handleShutdown('SIGINT'));
  })
  .catch((err) => {
    console.error('> [Ikoniz Retouch] Fatal error during Next.js initialization:', err);
    process.exit(1);
  });
