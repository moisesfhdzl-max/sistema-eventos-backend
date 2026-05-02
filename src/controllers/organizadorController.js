// src/controllers/organizadorController.js
import pool from '../config/database.js';

export const organizadorController = {
    // Obtener todos los organizadores
    async getAll(req, res) {
        try {
            const [rows] = await pool.query('SELECT * FROM ORGANIZADOR');
            res.json(rows);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Obtener organizador por ID
    async getById(req, res) {
        try {
            const { id } = req.params;
            const [rows] = await pool.query('SELECT * FROM ORGANIZADOR WHERE organizador_id = ?', [id]);
            
            if (rows.length === 0) {
                return res.status(404).json({ error: 'Organizador no encontrado' });
            }
            res.json(rows[0]);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Crear nuevo organizador
    async create(req, res) {
        try {
            const { nombre, email, telefono } = req.body;
            const [result] = await pool.query(
                'INSERT INTO ORGANIZADOR (nombre, email, telefono) VALUES (?, ?, ?)',
                [nombre, email, telefono]
            );
            res.status(201).json({ 
                organizador_id: result.insertId, 
                nombre, 
                email, 
                telefono 
            });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    },

    // Actualizar organizador
    async update(req, res) {
        try {
            const { id } = req.params;
            const { nombre, email, telefono } = req.body;
            
            const [result] = await pool.query(
                'UPDATE ORGANIZADOR SET nombre = ?, email = ?, telefono = ? WHERE organizador_id = ?',
                [nombre, email, telefono, id]
            );
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Organizador no encontrado' });
            }
            res.json({ message: 'Organizador actualizado' });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    },

    // Eliminar organizador
    async delete(req, res) {
        try {
            const { id } = req.params;
            const [result] = await pool.query('DELETE FROM ORGANIZADOR WHERE organizador_id = ?', [id]);
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Organizador no encontrado' });
            }
            res.json({ message: 'Organizador eliminado' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};