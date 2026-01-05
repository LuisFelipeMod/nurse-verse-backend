const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');
const { protect } = require('../middleware/authMiddleware');

// POST /api/auth/register - Registrar usuário
router.post('/register', async (req, res) => {
    try {
        const { nome, email, senha, cargo } = req.body;

        // Criar usuário
        const usuario = await Usuario.create({
            nome,
            email,
            senha,
            cargo
        });

        sendTokenResponse(usuario, 201, res);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ error: 'Email já cadastrado' });
        }
        res.status(400).json({ error: error.message });
    }
});

// POST /api/auth/login - Login usuário
router.post('/login', async (req, res) => {
    try {
        const { email, senha } = req.body;

        // Validar email e senha
        if (!email || !senha) {
            return res.status(400).json({ error: 'Por favor, forneça um email e senha' });
        }

        // Verificar usuário
        const usuario = await Usuario.findOne({ email }).select('+senha');

        if (!usuario) {
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        // Verificar se a senha corresponde
        const isMatch = await usuario.matchPassword(senha);

        if (!isMatch) {
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        sendTokenResponse(usuario, 200, res);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET /api/auth/me - Dados do usuário atual
router.get('/me', protect, async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.user.id);
        res.status(200).json(usuario);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Função helper para obter token e criar resposta
const sendTokenResponse = (usuario, statusCode, res) => {
    // Criar token
    const token = usuario.getSignedJwtToken();

    res
        .status(statusCode)
        .json({
            success: true,
            token,
            user: { id: usuario._id, nome: usuario.nome, email: usuario.email, cargo: usuario.cargo }
        });
};

module.exports = router;
