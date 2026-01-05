const mongoose = require('mongoose');

const documentoSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: true,
    trim: true
  },
  tipo: {
    type: String,
    required: true,
    enum: ['protocolo', 'roteiro', 'anotacao'],
    index: true
  },
  conteudo: {
    type: String,
    required: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  categoria: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['rascunho', 'publicado', 'arquivado'],
    default: 'rascunho'
  },
  autor: {
    type: String,
    default: 'Sistema'
  },
  versao: {
    type: Number,
    default: 1
  },
  arquivoOriginal: {
    nome: String,
    tipo: String,
    tamanho: Number,
    caminho: String
  },
  metadados: {
    palavrasChave: [String],
    especialidade: String,
    nivelComplexidade: {
      type: String,
      enum: ['basico', 'intermediario', 'avancado']
    }
  }
}, {
  timestamps: true
});

// Índices para busca
documentoSchema.index({ titulo: 'text', conteudo: 'text', tags: 'text' });
documentoSchema.index({ tipo: 1, status: 1 });
documentoSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Documento', documentoSchema);
