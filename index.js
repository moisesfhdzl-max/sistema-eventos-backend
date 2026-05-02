// index.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './src/config/database.js';
import organizadorRoutes from './src/routes/organizadorRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ 
        message: '🎉 API del Sistema de Eventos',
        version: '1.0.0',
        endpoints: {
            organizadores: 'http://localhost:3000/api/organizadores'
        }
    });
});

// Rutas de la API
app.use('/api/organizadores', organizadorRoutes);

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor en http://localhost:${PORT}`);
});