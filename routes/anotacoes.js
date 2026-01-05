const express = require('express');
const router = express.Router();
const Documento = require('../models/Documento');

// GET /api/anotacoes - Listar todas as anotações
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, search, categoria } = req.query;
    
    const query = { tipo: 'anotacao' };
    
    if (search) {
      query.$text = { $search: search };
    }
    
    if (categoria) {
      query.categoria = categoria;
    }

    const anotacoes = await Documento.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Documento.countDocuments(query);

    res.json({
      anotacoes,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/anotacoes/:id - Buscar anotação específica
router.get('/:id', async (req, res) => {
  try {
    const anotacao = await Documento.findOne({ 
      _id: req.params.id, 
      tipo: 'anotacao' 
    });
    
    if (!anotacao) {
      return res.status(404).json({ error: 'Anotação não encontrada' });
    }
    
    res.json(anotacao);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/anotacoes - Criar nova anotação
router.post('/', async (req, res) => {
  try {
    const anotacao = new Documento({
      ...req.body,
      tipo: 'anotacao'
    });
    
    await anotacao.save();
    res.status(201).json(anotacao);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/anotacoes/:id - Atualizar anotação
router.put('/:id', async (req, res) => {
  try {
    const anotacao = await Documento.findOneAndUpdate(
      { _id: req.params.id, tipo: 'anotacao' },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!anotacao) {
      return res.status(404).json({ error: 'Anotação não encontrada' });
    }
    
    res.json(anotacao);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/anotacoes/:id - Excluir anotação
router.delete('/:id', async (req, res) => {
  try {
    const anotacao = await Documento.findOneAndDelete({ 
      _id: req.params.id, 
      tipo: 'anotacao' 
    });
    
    if (!anotacao) {
      return res.status(404).json({ error: 'Anotação não encontrada' });
    }
    
    res.json({ message: 'Anotação excluída com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
