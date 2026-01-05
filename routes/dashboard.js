const express = require('express');
const router = express.Router();
const Documento = require('../models/Documento');

// GET /api/dashboard - Estatísticas gerais
router.get('/', async (req, res) => {
  try {
    // Contadores por tipo
    const estatisticas = await Documento.aggregate([
      {
        $group: {
          _id: '$tipo',
          total: { $sum: 1 },
          publicados: {
            $sum: { $cond: [{ $eq: ['$status', 'publicado'] }, 1, 0] }
          },
          rascunhos: {
            $sum: { $cond: [{ $eq: ['$status', 'rascunho'] }, 1, 0] }
          }
        }
      }
    ]);

    // Documentos recentes
    const recentes = await Documento.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('titulo tipo status createdAt categoria');

    // Categorias mais usadas
    const categorias = await Documento.aggregate([
      { $match: { categoria: { $exists: true, $ne: null } } },
      { $group: { _id: '$categoria', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Atividade dos últimos 7 dias
    const seteDiasAtras = new Date();
    seteDiasAtras.setDate(seteDiasAtras.getDate() - 7);

    const atividadeRecente = await Documento.aggregate([
      { $match: { createdAt: { $gte: seteDiasAtras } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      estatisticas,
      recentes,
      categorias,
      atividadeRecente,
      resumo: {
        totalDocumentos: await Documento.countDocuments(),
        totalProtocolos: await Documento.countDocuments({ tipo: 'protocolo' }),
        totalRoteiros: await Documento.countDocuments({ tipo: 'roteiro' }),
        totalAnotacoes: await Documento.countDocuments({ tipo: 'anotacao' }),
        documentosPublicados: await Documento.countDocuments({ status: 'publicado' }),
        rascunhos: await Documento.countDocuments({ status: 'rascunho' })
      }
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/dashboard/busca - Busca global
router.get('/busca', async (req, res) => {
  try {
    const { q, limite = 10 } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Parâmetro de busca é obrigatório' });
    }

    const resultados = await Documento.find(
      { $text: { $search: q } },
      { score: { $meta: 'textScore' } }
    )
    .sort({ score: { $meta: 'textScore' } })
    .limit(parseInt(limite))
    .select('titulo tipo categoria status createdAt');

    res.json({
      query: q,
      total: resultados.length,
      resultados
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
