const express = require('express');
const router = express.Router();
const Documento = require('../models/Documento');

// GET /api/roteiros - Listar todos os roteiros
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search, categoria, status } = req.query;
    
    const query = { tipo: 'roteiro' };
    
    if (search) {
      query.$text = { $search: search };
    }
    
    if (categoria) {
      query.categoria = categoria;
    }
    
    if (status) {
      query.status = status;
    }

    const roteiros = await Documento.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Documento.countDocuments(query);

    res.json({
      roteiros,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/roteiros/:id - Buscar roteiro específico
router.get('/:id', async (req, res) => {
  try {
    const roteiro = await Documento.findOne({ 
      _id: req.params.id, 
      tipo: 'roteiro' 
    });
    
    if (!roteiro) {
      return res.status(404).json({ error: 'Roteiro não encontrado' });
    }
    
    res.json(roteiro);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/roteiros - Criar novo roteiro
router.post('/', async (req, res) => {
  try {
    const roteiro = new Documento({
      ...req.body,
      tipo: 'roteiro'
    });
    
    await roteiro.save();
    res.status(201).json(roteiro);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/roteiros/:id - Atualizar roteiro
router.put('/:id', async (req, res) => {
  try {
    const roteiro = await Documento.findOneAndUpdate(
      { _id: req.params.id, tipo: 'roteiro' },
      { ...req.body, versao: req.body.versao + 1 },
      { new: true, runValidators: true }
    );
    
    if (!roteiro) {
      return res.status(404).json({ error: 'Roteiro não encontrado' });
    }
    
    res.json(roteiro);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/roteiros/:id - Excluir roteiro
router.delete('/:id', async (req, res) => {
  try {
    const roteiro = await Documento.findOneAndDelete({ 
      _id: req.params.id, 
      tipo: 'roteiro' 
    });
    
    if (!roteiro) {
      return res.status(404).json({ error: 'Roteiro não encontrado' });
    }
    
    res.json({ message: 'Roteiro excluído com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
