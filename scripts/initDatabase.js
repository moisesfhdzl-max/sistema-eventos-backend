// scripts/initDatabase.js
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Script para crear la base de datos (SOLO si no existe)
const createDatabaseSQL = `CREATE DATABASE IF NOT EXISTS SistemaEventos`;

// Scripts para crear las tablas (UNA POR UNA)
const createTablesSQL = [
    `CREATE TABLE IF NOT EXISTS ORGANIZADOR (
        organizador_id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        telefono VARCHAR(20)
    )`,
    
    `CREATE TABLE IF NOT EXISTS EVENTO (
        evento_id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(200) NOT NULL,
        fecha_inicio DATE NOT NULL,
        fecha_fin DATE NOT NULL,
        lugar VARCHAR(150),
        organizador_id INT NOT NULL,
        FOREIGN KEY (organizador_id) REFERENCES ORGANIZADOR(organizador_id) ON DELETE CASCADE
    )`,
    
    `CREATE TABLE IF NOT EXISTS SALA (
        sala_id INT AUTO_INCREMENT PRIMARY KEY,
        nombre_sala VARCHAR(100) NOT NULL,
        capacidad INT NOT NULL,
        ubicacion VARCHAR(100)
    )`,
    
    `CREATE TABLE IF NOT EXISTS SESION (
        sesion_id INT AUTO_INCREMENT PRIMARY KEY,
        titulo VARCHAR(200) NOT NULL,
        hora_inicio DATETIME NOT NULL,
        hora_fin DATETIME NOT NULL,
        evento_id INT NOT NULL,
        sala_id INT NOT NULL,
        FOREIGN KEY (evento_id) REFERENCES EVENTO(evento_id) ON DELETE CASCADE,
        FOREIGN KEY (sala_id) REFERENCES SALA(sala_id) ON DELETE RESTRICT
    )`,
    
    `CREATE TABLE IF NOT EXISTS PONENTE (
        ponente_id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        biografia TEXT,
        email VARCHAR(100) UNIQUE NOT NULL
    )`,
    
    `CREATE TABLE IF NOT EXISTS SESION_PONENTE (
        sesion_id INT NOT NULL,
        ponente_id INT NOT NULL,
        PRIMARY KEY (sesion_id, ponente_id),
        FOREIGN KEY (sesion_id) REFERENCES SESION(sesion_id) ON DELETE CASCADE,
        FOREIGN KEY (ponente_id) REFERENCES PONENTE(ponente_id) ON DELETE CASCADE
    )`,
    
    `CREATE TABLE IF NOT EXISTS USUARIO (
        usuario_id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        fecha_registro DATE NOT NULL DEFAULT (CURRENT_DATE)
    )`,
    
    `CREATE TABLE IF NOT EXISTS INSCRIPCION (
        usuario_id INT NOT NULL,
        sesion_id INT NOT NULL,
        fecha_inscripcion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (usuario_id, sesion_id),
        FOREIGN KEY (usuario_id) REFERENCES USUARIO(usuario_id) ON DELETE CASCADE,
        FOREIGN KEY (sesion_id) REFERENCES SESION(sesion_id) ON DELETE CASCADE
    )`
];

// Datos de prueba (INSERTS separados)
const seedData = [
    `INSERT INTO ORGANIZADOR (nombre, email, telefono) VALUES 
    ('Tech Events SA', 'contacto@techevents.com', '555-0101'),
    ('Cultural Forum', 'info@culturalforum.org', '555-0102'),
    ('Educa Digital', 'eventos@educadigital.com', '555-0103')`,
    
    `INSERT INTO EVENTO (nombre, fecha_inicio, fecha_fin, lugar, organizador_id) VALUES 
    ('Conferencia Tech 2025', '2025-03-15', '2025-03-17', 'Centro de Convenciones', 1),
    ('Festival Cultural', '2025-04-20', '2025-04-22', 'Teatro Municipal', 2),
    ('Workshop Desarrollo Web', '2025-05-10', '2025-05-11', 'Espacio Coworking', 3)`,
    
    `INSERT INTO SALA (nombre_sala, capacidad, ubicacion) VALUES 
    ('Auditorio Principal', 500, 'Piso 1'),
    ('Sala A', 100, 'Piso 2'),
    ('Sala B', 80, 'Piso 2'),
    ('Sala de Talleres', 50, 'Piso 3')`,
    
    `INSERT INTO SESION (titulo, hora_inicio, hora_fin, evento_id, sala_id) VALUES 
    ('Keynote: IA en 2025', '2025-03-15 09:00:00', '2025-03-15 11:00:00', 1, 1),
    ('Taller de Python Avanzado', '2025-03-15 14:00:00', '2025-03-15 17:00:00', 1, 4),
    ('Concierto de Apertura', '2025-04-20 19:00:00', '2025-04-20 21:00:00', 2, 1),
    ('React para Principiantes', '2025-05-10 10:00:00', '2025-05-10 13:00:00', 3, 3)`,
    
    `INSERT INTO PONENTE (nombre, biografia, email) VALUES 
    ('Dra. María González', 'Experta en IA con 15 años de experiencia', 'maria.gonzalez@email.com'),
    ('Ing. Carlos López', 'Desarrollador Senior en Google', 'carlos.lopez@email.com'),
    ('Mtro. Juan Pérez', 'Especialista en metodologías ágiles', 'juan.perez@email.com')`,
    
    `INSERT INTO SESION_PONENTE (sesion_id, ponente_id) VALUES 
    (1, 1), (2, 2), (4, 3)`,
    
    `INSERT INTO USUARIO (nombre, email, fecha_registro) VALUES 
    ('Ana Martínez', 'ana.martinez@email.com', '2025-01-15'),
    ('Luis Rodríguez', 'luis.rodriguez@email.com', '2025-01-16'),
    ('Sofía Hernández', 'sofia.hernandez@email.com', '2025-01-17')`,
    
    `INSERT INTO INSCRIPCION (usuario_id, sesion_id, fecha_inscripcion) VALUES 
    (1, 1, NOW()), (1, 2, NOW()), (2, 1, NOW()), (3, 4, NOW())`
];

async function initDatabase() {
    let connection;
    try {
        console.log('🔌 Intentando conectar a MySQL/MariaDB...');
        console.log(`   Host: ${process.env.DB_HOST || 'localhost'}`);
        console.log(`   User: ${process.env.DB_USER || 'root'}`);
        console.log(`   Port: ${process.env.DB_PORT || 3306}`);
        
        // Conectar SIN seleccionar base de datos
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            port: process.env.DB_PORT || 3306,
            multipleStatements: true
        });

        console.log('📀 Conectado a la base de datos');
        
        // 1. Crear la base de datos
        console.log('🏗️  Creando base de datos...');
        await connection.query(createDatabaseSQL);
        console.log('✅ Base de datos creada/verificada');
        
        // 2. Usar la base de datos
        console.log('📂 Seleccionando base de datos SistemaEventos...');
        await connection.query('USE SistemaEventos');
        console.log('✅ Base de datos seleccionada');
        
        // 3. Crear cada tabla individualmente
        console.log('📋 Creando tablas...');
        for (let i = 0; i < createTablesSQL.length; i++) {
            try {
                await connection.query(createTablesSQL[i]);
                console.log(`   ✅ Tabla ${i + 1}/${createTablesSQL.length} creada`);
            } catch (error) {
                console.log(`   ⚠️ Tabla ${i + 1}/${createTablesSQL.length}: ${error.message}`);
            }
        }
        console.log('✅ Todas las tablas procesadas');
        
        // 4. Insertar datos de prueba
        console.log('📝 Insertando datos de prueba...');
        for (let i = 0; i < seedData.length; i++) {
            try {
                await connection.query(seedData[i]);
                console.log(`   ✅ Insert ${i + 1}/${seedData.length} completado`);
            } catch (error) {
                console.log(`   ⚠️ Insert ${i + 1}/${seedData.length}: ${error.message}`);
            }
        }
        console.log('✅ Datos de prueba insertados');
        
        console.log('🎉 ¡Base de datos inicializada correctamente!');
        
        // Mostrar resumen
        const [tables] = await connection.query('SHOW TABLES');
        console.log('\n📊 Tablas creadas:');
        tables.forEach(table => {
            console.log(`   - ${Object.values(table)[0]}`);
        });
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('📋 Detalle completo:', error);
    } finally {
        if (connection) {
            await connection.end();
            console.log('🔌 Conexión cerrada');
        }
    }
}

initDatabase();