// Mock Database Service
// This module simulates a database using in-memory arrays to allow for business logic
// implementation without a real database connection, which is currently blocked.

// --- Static Data / Annexes ---

const vehiculos = [
  { id: 1, placa: 'AEF641', tipo: 'Camioneta', categoria: 'M1', en_libros: true, descripcion: 'Vehículo oficial en libros (Koleos)', tank_capacity_liters: 60, expected_consumption_km_l: 10 },
  { id: 2, placa: 'CMR-PERS', tipo: 'Auto', categoria: 'M1', en_libros: false, descripcion: 'Vehículo personal del Gerente (reembolsos)', tank_capacity_liters: 50, expected_consumption_km_l: 12 },
];

const reference_fuel_prices = {
    '95': { min: 18.00, max: 22.00 }, // S/ per Gallon, let's assume it's per liter for simplicity
    '98': { min: 20.00, max: 25.00 },
    'diesel': { min: 16.00, max: 20.00 },
};

const supplier_whitelist = ['Repsol', 'Primax', 'Petroperu', 'Taller XYZ'];
const supplier_blacklist = ['Grifo Fantasma S.A.C.', 'Taller Dudoso'];


// --- Dynamic Data Tables ---

const gastos = [
    { id: 1, vehiculo_id: 1, tipo_gasto: 'combustible', proveedor: 'Repsol', ruc_proveedor: '203 Repsol', fecha: '2024-05-10', monto: 150.00, igv: 27.00, igv_credito: false, comprobante: 'F001-1234', km: 55000, estado: 'aprobado', tope_excedido: false },
    { id: 2, vehiculo_id: 1, tipo_gasto: 'mantenimiento', proveedor: 'Taller XYZ', ruc_proveedor: '104 Taller', fecha: '2024-05-15', monto: 900.00, igv: 162.00, igv_credito: false, comprobante: 'F002-5678', km: 55200, estado: 'en_aprobacion', tope_excedido: true },
];

const bitacora = [
    { id: 1, vehiculo_id: 1, fecha: '2024-05-10', ruta: 'Oficina - Cliente A - Oficina', km_ini: 54980, km_fin: 55050, conductor: 'Juan Perez' },
    { id: 2, vehiculo_id: 1, fecha: '2024-05-15', ruta: 'Visita a proveedor', km_ini: 55180, km_fin: 55220, conductor: 'Juan Perez' },
];

let nextGastoId = 3;

// --- Database Interaction Functions ---

const findVehiculoById = (id) => {
    return vehiculos.find(v => v.id === id);
}

const findVehiculoByPlaca = (placa) => {
    return vehiculos.find(v => v.placa === placa);
};

const findGastoById = (id) => {
    return gastos.find(g => g.id === id);
};

const saveGasto = (gasto) => {
    gasto.id = nextGastoId++;
    gastos.push(gasto);
    return gasto;
};

const findBitacoraByVehiculoAndDate = (vehiculo_id, fechaGasto) => {
    const gastoDate = new Date(fechaGasto);
    return bitacora.find(b => {
        if (b.vehiculo_id !== vehiculo_id) return false;
        const bitacoraDate = new Date(b.fecha);
        const diffDays = Math.ceil(Math.abs(gastoDate - bitacoraDate) / (1000 * 60 * 60 * 24));
        return diffDays <= 2;
    });
};

const getAllGastos = () => {
    return gastos;
}

module.exports = {
    findVehiculoById,
    findVehiculoByPlaca,
    findGastoById,
    saveGasto,
    findBitacoraByVehiculoAndDate,
    getAllGastos,
    reference_fuel_prices,
    supplier_whitelist,
    supplier_blacklist,
};
