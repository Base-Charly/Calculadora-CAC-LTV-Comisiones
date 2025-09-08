// Using only the built-in http module as dependency installation is not working in this environment.
const http = require('http');

// Import API handlers
const { handleGastosRequest } = require('./api/gastos');
// Other handlers are kept for structure but are not fully implemented
const { handleBitacoraRequest } = require('./api/bitacora');
const { handleApprovalRequest } = require('./api/aprobaciones');

// Define the port from environment variables, defaulting to 3000
const PORT = process.env.PORT || 3000;

// Create the server
const server = http.createServer((req, res) => {
  // Basic routing
  const url = req.url;

  if (url === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      message: 'Servidor de Meza Foods Expense Automation funcionando (modo sin dependencias).',
      status: 'ok',
      environment_issue: 'npm and yarn installs are not creating node_modules. Unable to use external dependencies like Express or pg.'
    }));
  } else if (url.startsWith('/gastos')) {
    handleGastosRequest(req, res);
  } else if (url.startsWith('/bitacora')) {
    handleBitacoraRequest(req, res);
  } else if (url.startsWith('/aprobaciones')) {
    handleApprovalRequest(req, res);
  } else {
    // Handle 404 Not Found
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: `Ruta no encontrada: ${req.method} ${req.url}` }));
  }
});

// Start listening for requests if this file is run directly
if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT} (usando http nativo)`);
  });
}

// Export the server for potential testing
module.exports = server;
