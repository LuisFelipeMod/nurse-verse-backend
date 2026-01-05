const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

exports.protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        // Set token from Bearer token in header
        token = req.headers.authorization.split(' ')[1];
    }

    // Make sure token exists
    if (!token) {
        return res.status(401).json({ error: 'Não autorizado para acessar esta rota' });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = await Usuario.findById(decoded.id);

        next();
    } catch (err) {
        return res.status(401).json({ error: 'Não autorizado para acessar esta rota' });
    }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.cargo)) {
            return res.status(403).json({
                error: `Cargo do usuário ${req.user.cargo} não está autorizado a acessar esta rota`
            });
        }
        next();
    };
};
