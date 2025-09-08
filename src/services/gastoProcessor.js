const db = require('./mockDatabase');

const FRAUD_RULES = {
    BLACKLISTED_SUPPLIER: { score: 100, message: "Proveedor en lista negra." },
    MISSING_BITACORA: { score: 80, message: "No se encontró registro de bitácora coincidente." },
    INVALID_FUEL_CONSUMPTION: { score: 50, message: "El consumo de combustible está fuera del rango esperado." },
    EXCEEDS_TANK_CAPACITY: { score: 90, message: "La cantidad de combustible excede la capacidad del tanque." },
    MAINTENANCE_CAP_EXCEEDED: { score: 30, message: "Gasto de mantenimiento excede el tope de S/ 800." },
    FUEL_CAP_EXCEEDED: { score: 30, message: "Gasto de combustible excede el tope mensual de S/ 1,200." },
};


// --- Main Processing Function ---

function processNewGasto(gastoData) {
    const { placa, monto, tipo_gasto, fecha, proveedor, precio_litro } = gastoData;
    const issues = [];

    // 1. Find Vehicle
    const vehiculo = db.findVehiculoByPlaca(placa);
    if (!vehiculo) {
        return { success: false, fraud_score: 100, issues: [{...FRAUD_RULES.MISSING_BITACORA, message: `Placa '${placa}' no encontrada.`}], gasto: null };
    }
    gastoData.vehiculo_id = vehiculo.id;

    // 2. Supplier Validation
    if (db.supplier_blacklist.includes(proveedor)) {
        issues.push(FRAUD_RULES.BLACKLISTED_SUPPLIER);
    }

    // 3. Bitácora Cruce
    const bitacoraEntry = db.findBitacoraByVehiculoAndDate(vehiculo.id, fecha);
    if (!bitacoraEntry) {
        issues.push(FRAUD_RULES.MISSING_BITACORA);
    }

    // 4. Fuel Consumption Validation (with improved logic)
    if (tipo_gasto === 'combustible' && precio_litro) {
        const litros = monto / precio_litro;
        if (litros > vehiculo.tank_capacity_liters) {
            issues.push(FRAUD_RULES.EXCEEDS_TANK_CAPACITY);
        } else if (bitacoraEntry && bitacoraEntry.km_fin > bitacoraEntry.km_ini) {
            const kmRecorridos = bitacoraEntry.km_fin - bitacoraEntry.km_ini;
            const consumoObservado = kmRecorridos / litros;
            const consumoEsperado = vehiculo.expected_consumption_km_l;
            const tolerancia = 0.20;
            if (Math.abs(consumoObservado - consumoEsperado) / consumoEsperado > tolerancia) {
                issues.push(FRAUD_RULES.INVALID_FUEL_CONSUMPTION);
            }
        }
    }

    // 5. Spending Caps
    if (tipo_gasto === 'combustible' && monto > 1200) {
        issues.push(FRAUD_RULES.FUEL_CAP_EXCEEDED);
    }
    if (tipo_gasto === 'mantenimiento' && monto > 800) {
        issues.push(FRAUD_RULES.MAINTENANCE_CAP_EXCEEDED);
    }

    // --- Calculate Final Score and Set Status ---
    const fraud_score = issues.reduce((total, issue) => total + issue.score, 0);
    gastoData.fraud_score = fraud_score;
    gastoData.igv_credito = vehiculo.categoria !== 'M1';

    if (fraud_score >= 80) {
        gastoData.estado = 'rechazado';
    } else if (fraud_score > 0) {
        gastoData.estado = 'en_aprobacion';
    } else {
        gastoData.estado = 'aprobado';
    }

    const newGasto = db.saveGasto(gastoData);

    return {
        success: true,
        fraud_score,
        issues,
        gasto: newGasto,
    };
}

module.exports = {
    processNewGasto,
};
