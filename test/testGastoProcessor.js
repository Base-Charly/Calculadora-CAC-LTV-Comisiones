// Test suite for the Gasto Processor service using only built-in modules.
const assert = require('assert');
const { processNewGasto } = require('../src/services/gastoProcessor');

function runTests() {
    console.log('Running tests for Gasto Processor...');
    let testCounter = 0;

    // Test Case 1: Perfect expense, should be auto-approved
    let validGasto = {
        placa: 'AEF641',
        monto: 140.00,
        tipo_gasto: 'combustible',
        fecha: '2024-05-11',
        proveedor: 'Repsol',
        precio_litro: 20.00,
    };
    let result = processNewGasto(validGasto);
    assert.strictEqual(result.gasto.estado, 'aprobado', 'Test Case 1 Failed: Should be auto-approved.');
    assert.strictEqual(result.fraud_score, 0, 'Test Case 1 Failed: Fraud score should be 0.');
    console.log(`✓ Test Case ${++testCounter} Passed: Perfect expense is auto-approved.`);

    // Test Case 2: Expense exceeds maintenance cap, should go to approval
    let maintenanceCapGasto = {
        placa: 'AEF641',
        monto: 950.00,
        tipo_gasto: 'mantenimiento',
        fecha: '2024-05-16',
        proveedor: 'Taller XYZ',
    };
    result = processNewGasto(maintenanceCapGasto);
    assert.strictEqual(result.gasto.estado, 'en_aprobacion', 'Test Case 2 Failed: Should be en_aprobacion.');
    assert.strictEqual(result.fraud_score, 30, 'Test Case 2 Failed: Fraud score should be 30.');
    console.log(`✓ Test Case ${++testCounter} Passed: Expense exceeding cap requires approval.`);

    // Test Case 3: Expense from a blacklisted supplier, should be rejected
    let blacklistedGasto = {
        placa: 'AEF641',
        monto: 140.00,
        tipo_gasto: 'combustible',
        fecha: '2024-05-11',
        proveedor: 'Grifo Fantasma S.A.C.',
        precio_litro: 20.00,
    };
    result = processNewGasto(blacklistedGasto);
    assert.strictEqual(result.gasto.estado, 'rechazado', 'Test Case 3 Failed: Should be rechazado.');
    assert.strictEqual(result.fraud_score, 100, 'Test Case 3 Failed: Fraud score should be 100.');
    console.log(`✓ Test Case ${++testCounter} Passed: Expense from blacklisted supplier is rejected.`);

    // Test Case 4: Fuel amount exceeds tank capacity, should be rejected
    let tankCapacityGasto = {
        placa: 'AEF641', // 60L tank
        monto: 1200.00, // Kept under cap
        tipo_gasto: 'combustible',
        fecha: '2024-05-11',
        proveedor: 'Repsol',
        precio_litro: 19.00, // 1200 / 19 = 63.15 Liters > 60L tank
    };
    result = processNewGasto(tankCapacityGasto);
    assert.strictEqual(result.gasto.estado, 'rechazado', 'Test Case 4 Failed: Should be rechazado.');
    assert.strictEqual(result.fraud_score, 90, 'Test Case 4 Failed: Fraud score should be 90.');
    console.log(`✓ Test Case ${++testCounter} Passed: Fuel expense exceeding tank capacity is rejected.`);

    // Test Case 5: Multiple issues (no bitacora, maintenance cap), should be rejected
     let multipleIssuesGasto = {
        placa: 'AEF641',
        monto: 1000.00,
        tipo_gasto: 'mantenimiento',
        fecha: '2025-01-01', // No bitacora
        proveedor: 'Taller XYZ',
    };
    result = processNewGasto(multipleIssuesGasto);
    assert.strictEqual(result.gasto.estado, 'rechazado', 'Test Case 5 Failed: Should be rechazado.');
    assert.strictEqual(result.fraud_score, 80 + 30, 'Test Case 5 Failed: Fraud score should be sum of issues.');
    console.log(`✓ Test Case ${++testCounter} Passed: Expense with multiple issues is rejected with summed score.`);


    console.log('\nAll tests passed!');
}

// Run the tests
runTests();
