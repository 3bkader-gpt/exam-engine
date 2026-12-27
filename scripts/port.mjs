import net from 'node:net';

/**
 * Some sandboxes accept TCP connections to wildcard hosts (0.0.0.0 / ::)
 * on every port, which makes Remotion's port-availability probe report
 * "No available ports found". Remap wildcard connects to loopback, which
 * is what the probe actually means to test.
 */
const originalConnect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function patchedConnect(...args) {
  const [first, second] = args;
  if (typeof first === 'number' && (second === '0.0.0.0' || second === '::')) {
    args[1] = '127.0.0.1';
  } else if (
    first &&
    typeof first === 'object' &&
    (first.host === '0.0.0.0' || first.host === '::')
  ) {
    args[0] = { ...first, host: '127.0.0.1' };
  }
  return originalConnect.apply(this, args);
};

/** Remotion serves the bundle on a local port; ask the OS for a free one. */
export function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}
