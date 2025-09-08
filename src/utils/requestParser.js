// Utility to parse the body of an incoming HTTP request.
// This is needed because we are not using a framework like Express.

function parseRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                resolve(JSON.parse(body));
            } catch (error) {
                reject(new Error('Invalid JSON in request body'));
            }
        });
        req.on('error', (err) => {
            reject(err);
        });
    });
}

module.exports = { parseRequestBody };
