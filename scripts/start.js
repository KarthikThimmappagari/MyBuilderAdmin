const net = require('net');
const { spawn } = require('child_process');

/**
 * Checks if a port is available.
 * @param {number} port 
 * @returns {Promise<boolean>}
 */
async function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer()
      .once('error', () => {
        resolve(false);
      })
      .once('listening', () => {
        server.close();
        resolve(true);
      })
      .listen(port);
  });
}

/**
 * Finds the first available port starting from startPort.
 * @param {number} startPort 
 * @returns {Promise<number>}
 */
async function findAvailablePort(startPort) {
  let port = startPort;
  while (!(await isPortAvailable(port))) {
    console.log(`\x1b[33minfo\x1b[0m Port ${port} is in use, trying ${port + 1}...`);
    port++;
    if (port > startPort + 10) { // Limit search range
        break;
    }
  }
  return port;
}

async function run() {
  const defaultPort = 8081;
  const port = await findAvailablePort(defaultPort);
  
  if (port !== defaultPort) {
      console.log(`\x1b[32minfo\x1b[0m Starting dev server on available port: ${port}`);
      console.log(`\x1b[33mwarning\x1b[0m Your app is configured to look for Metro on port ${defaultPort} by default.`);
      console.log(`\x1b[33mwarning\x1b[0m For Android, run: \x1b[1madb reverse tcp:${defaultPort} tcp:${port}\x1b[0m`);
      console.log(`\x1b[33mwarning\x1b[0m For iOS, you may need to change the 'Bundle URL' in the developer menu (Shake device -> Change Bundle Location).`);
  } else {
      console.log(`\x1b[32minfo\x1b[0m Starting dev server on default port: ${port}`);
  }
  
  // Forward all arguments to react-native start
  const args = ['react-native', 'start', '--port', port.toString(), ...process.argv.slice(2)];
  
  const child = spawn('npx', args, { 
    stdio: 'inherit',
    shell: true 
  });
  
  child.on('exit', (code) => {
    process.exit(code || 0);
  });

  // Handle termination
  process.on('SIGINT', () => child.kill('SIGINT'));
  process.on('SIGTERM', () => child.kill('SIGTERM'));
}

run().catch(err => {
    console.error('\x1b[31merror\x1b[0m Failed to start dev server:', err);
    process.exit(1);
});
