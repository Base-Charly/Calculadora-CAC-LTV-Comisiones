// API Handler for Gastos (Expenses)

const gastoProcessor = require('../services/gastoProcessor');
const db = require('../services/mockDatabase');
const { parseRequestBody } = require('../utils/requestParser');

async function handleGastosRequest(req, res) {
    const { method } = req;

    if (method === 'GET') {
        // List all expenses
        const allGastos = db.getAllGastos();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(allGastos));
    } else if (method === 'POST') {
        // Create a new expense
        try {
            const body = await parseRequestBody(req);
            const result = gastoProcessor.processNewGasto(body);

            if (result.success) {
                res.writeHead(201, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(result.gasto));
            } else {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ errors: result.errors }));
            }
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'Error processing request', error: error.message }));
        }
    } else {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: `Method ${method} Not Allowed` }));
    }
}

module.exports = { handleGastosRequest };
