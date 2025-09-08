-- Base de datos para el sistema de automatización de gastos vehiculares de Meza Foods S.A.C.

-- Tabla para registrar los vehículos de la empresa y los asociados
CREATE TABLE vehiculos (
    id SERIAL PRIMARY KEY,
    placa VARCHAR(10) UNIQUE NOT NULL,
    tipo VARCHAR(50), -- E.g., Camioneta, Auto, Furgoneta
    categoria VARCHAR(5) CHECK (categoria IN ('M1', 'N1', 'Otro')), -- Categoría según regulación
    en_libros BOOLEAN DEFAULT FALSE, -- True si es activo de la empresa (AEF641), False si es de terceros (CMR)
    descripcion TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla principal para registrar cada gasto individual
CREATE TABLE gastos (
    id SERIAL PRIMARY KEY,
    vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id),
    tipo_gasto VARCHAR(50) NOT NULL CHECK (tipo_gasto IN ('combustible', 'mantenimiento', 'seguro', 'peaje', 'otro')),
    proveedor VARCHAR(255),
    ruc_proveedor VARCHAR(11),
    fecha DATE NOT NULL,
    monto NUMERIC(10, 2) NOT NULL,
    igv NUMERIC(10, 2) NOT NULL,
    igv_credito BOOLEAN DEFAULT TRUE, -- False para vehículos categoría M1
    comprobante VARCHAR(255), -- Serie y número de la factura/boleta
    km INTEGER,
    estado VARCHAR(50) DEFAULT 'registrado' CHECK (estado IN ('registrado', 'en_aprobacion', 'aprobado', 'rechazado', 'pagado')),
    tope_excedido BOOLEAN DEFAULT FALSE,
    url_pdf VARCHAR(512),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla para la bitácora de viajes, vinculada a los gastos
CREATE TABLE bitacora (
    id SERIAL PRIMARY KEY,
    vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id),
    fecha DATE NOT NULL,
    ruta TEXT NOT NULL,
    km_ini INTEGER NOT NULL,
    km_fin INTEGER NOT NULL,
    conductor VARCHAR(255),
    motivo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla para gestionar los reembolsos consolidados (para vehículos no en libros)
CREATE TABLE reembolsos (
    id SERIAL PRIMARY KEY,
    titular VARCHAR(255) NOT NULL, -- E.g., 'CMR' para el Gerente
    periodo VARCHAR(7) NOT NULL, -- Formato YYYY-MM
    total NUMERIC(10, 2) NOT NULL,
    estado VARCHAR(50) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aprobado', 'pagado')),
    url_zip VARCHAR(512), -- Enlace al ZIP con todos los comprobantes del periodo
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla para el seguimiento del flujo de aprobaciones
CREATE TABLE aprobaciones (
    id SERIAL PRIMARY KEY,
    gasto_id INTEGER REFERENCES gastos(id),
    reembolso_id INTEGER REFERENCES reembolsos(id),
    etapa VARCHAR(100) NOT NULL, -- E.g., 'Admin', 'Gerencia'
    aprobador VARCHAR(255),
    estado VARCHAR(50) NOT NULL CHECK (estado IN ('pendiente', 'aprobado', 'rechazado')),
    comentarios TEXT,
    fecha_decision TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_gasto_or_reembolso CHECK (gasto_id IS NOT NULL OR reembolso_id IS NOT NULL)
);

-- Insertar los vehículos iniciales para poder referenciarlos
INSERT INTO vehiculos (placa, tipo, categoria, en_libros, descripcion) VALUES
('AEF641', 'Camioneta', 'M1', TRUE, 'Vehículo oficial en libros (Koleos)'),
('CMR-PERS', 'Auto', 'M1', FALSE, 'Vehículo personal del Gerente (reembolsos)');
