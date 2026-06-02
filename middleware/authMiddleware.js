import jwt from 'jsonwebtoken';
import { readData } from '../config/db.js';

export const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            const users = await readData('users');
            req.user = users.find(u => u.id === decoded.id);
            
            if (!req.user) {
                return res.status(401).json({ message: 'Utilizador não encontrado' });
            }
            
            next();
        } catch (error) {
            res.status(401).json({ message: 'Não autorizado, token falhou' });
        }
    }

    if (!token) {
        return res.status(401).json({ message: 'Não autorizado, sem token' });
    }
};

export const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Acesso negado: Apenas administradores' });
    }
};
