const express = require('express');
const router = express.Router();
const Documento = require('../models/Documento');

// GET /api/protocolos - Listar todos os protocolos
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search, categoria, status } = req.query;
    
    const query = { tipo: 'protocolo' };
    
    if (search) {
      query.$text = { $search: search };
    }
    
    if (categoria) {
      query.categoria = categoria;
    }
    
    if (status) {
      query.status = status;
    }

    const protocolos = await Documento.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Documento.countDocuments(query);

    res.json({
      protocolos,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/protocolos/:id - Buscar protocolo específico
router.get('/:id', async (req, res) => {
  try {
    const protocolo = await Documento.findOne({ 
      _id: req.params.id, 
      tipo: 'protocolo' 
    });
    
    if (!protocolo) {
      return res.status(404).json({ error: 'Protocolo não encontrado' });
    }
    
    res.json(protocolo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/protocolos - Criar novo protocolo
router.post('/', async (req, res) => {
  try {
    const protocolo = new Documento({
      ...req.body,
      tipo: 'protocolo'
    });
    
    await protocolo.save();
    res.status(201).json(protocolo);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/protocolos/:id - Atualizar protocolo
router.put('/:id', async (req, res) => {
  try {
    const protocolo = await Documento.findOneAndUpdate(
      { _id: req.params.id, tipo: 'protocolo' },
      { ...req.body, versao: req.body.versao + 1 },
      { new: true, runValidators: true }
    );
    
    if (!protocolo) {
      return res.status(404).json({ error: 'Protocolo não encontrado' });
    }
    
    res.json(protocolo);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/protocolos/:id - Excluir protocolo
router.delete('/:id', async (req, res) => {
  try {
    const protocolo = await Documento.findOneAndDelete({ 
      _id: req.params.id, 
      tipo: 'protocolo' 
    });
    
    if (!protocolo) {
      return res.status(404).json({ error: 'Protocolo não encontrado' });
    }
    
    res.json({ message: 'Protocolo excluído com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
