const http = require('http');
const app = require('./app');
const env = require('./config/env');
const validateAuthConfig = require('./config/validateAuthConfig');
const connectDB = require('./config/db');
const logger = require('./config/logger');
const { initSocket, getIO } = require('./socket');
const mongoose = require('mongoose');
require('./models');

let server;
let isShuttingDown = false;

const shutdown = async (exitCode = 0) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  try {
    const io = getIO();
    if (io) {
      await new Promise((resolve) => io.close(resolve));
    } else if (server?.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }

    await mongoose.disconnect();
    process.exitCode = exitCode;
  } catch (error) {
    logger.error(`Shutdown failed: ${error.message}`, { stack: error.stack });
    process.exitCode = 1;
  }
};

const start = async () => {
  validateAuthConfig(env);

  const httpServer = http.createServer(app);
  initSocket(httpServer);

  server = httpServer.listen(env.port, '0.0.0.0', () => {
    logger.info(`Server running in ${env.nodeEnv} mode on port ${env.port}`);
  });

  await connectDB();
};

/* eslint-disable no-process-exit */
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`, { stack: err.stack });
  shutdown(1);
});

process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.message}`, { stack: err.stack });
  shutdown(1);
});

process.on('SIGTERM', () => {
  logger.info('Received SIGTERM; shutting down');
  shutdown(0);
});

process.on('SIGINT', () => {
  logger.info('Received SIGINT; shutting down');
  shutdown(0);
});
/* eslint-enable no-process-exit */

start().catch((err) => {
  logger.error(`Server startup failed: ${err.message}`, { stack: err.stack });
  shutdown(1);
});
