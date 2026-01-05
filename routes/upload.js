const express = require('express');
const multer = require('multer');
const mammoth = require('mammoth');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const Documento = require('../models/Documento');

// Configuração do multer para upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_PATH || './uploads';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/msword', // .doc
    'text/plain', // .txt
    'application/pdf'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de arquivo não suportado. Use .docx, .doc, .txt ou .pdf'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB
  },
  fileFilter: fileFilter
});

// POST /api/upload - Upload e conversão de documento
router.post('/', upload.single('documento'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo foi enviado' });
    }

    const { tipo, titulo, categoria, tags } = req.body;
    
    if (!tipo || !titulo) {
      return res.status(400).json({ 
        error: 'Tipo e título são obrigatórios' 
      });
    }

    let conteudo = '';
    
    // Processar arquivo baseado no tipo
    if (req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      // Converter .docx para HTML
      const result = await mammoth.convertToHtml({ path: req.file.path });
      conteudo = result.value;
      
      if (result.messages.length > 0) {
        console.log('Avisos na conversão:', result.messages);
      }
    } else if (req.file.mimetype === 'text/plain') {
      // Ler arquivo de texto
      conteudo = fs.readFileSync(req.file.path, 'utf8');
    } else {
      return res.status(400).json({ 
        error: 'Conversão automática disponível apenas para .docx e .txt' 
      });
    }

    // Criar documento no banco
    const documento = new Documento({
      titulo,
      tipo,
      conteudo,
      categoria: categoria || 'Geral',
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      status: 'rascunho',
      arquivoOriginal: {
        nome: req.file.originalname,
        tipo: req.file.mimetype,
        tamanho: req.file.size,
        caminho: req.file.path
      }
    });

    await documento.save();

    res.status(201).json({
      message: 'Documento convertido e salvo com sucesso',
      documento: {
        id: documento._id,
        titulo: documento.titulo,
        tipo: documento.tipo,
        categoria: documento.categoria,
        status: documento.status,
        createdAt: documento.createdAt
      }
    });

  } catch (error) {
    // Limpar arquivo em caso de erro
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ error: error.message });
  }
});

// GET /api/upload/preview - Preview do arquivo antes de salvar
router.post('/preview', upload.single('documento'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo foi enviado' });
    }

    let conteudo = '';
    let preview = '';

    if (req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.convertToHtml({ path: req.file.path });
      conteudo = result.value;
      preview = conteudo.substring(0, 500) + (conteudo.length > 500 ? '...' : '');
    } else if (req.file.mimetype === 'text/plain') {
      conteudo = fs.readFileSync(req.file.path, 'utf8');
      preview = conteudo.substring(0, 500) + (conteudo.length > 500 ? '...' : '');
    }

    // Limpar arquivo temporário
    fs.unlinkSync(req.file.path);

    res.json({
      nomeArquivo: req.file.originalname,
      tamanho: req.file.size,
      tipo: req.file.mimetype,
      preview,
      palavras: conteudo.split(/\s+/).length
    });

  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
