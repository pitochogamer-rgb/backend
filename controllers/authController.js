import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { readData, writeData, getNextId } from '../config/db.js';

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

export const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Todos os campos são obrigatórios' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password deve ter pelo menos 6 caracteres' });
        }

        const users = await readData('users');

        if (users.find(u => u.email === email)) {
            return res.status(400).json({ message: 'Email já registado' });
        }

        if (users.find(u => u.username === username)) {
            return res.status(400).json({ message: 'Utilizador já existe' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = {
            id: getNextId(users),
            username,
            email,
            password: hashedPassword,
            role: 'user',
            banned: false,
            created_at: new Date().toISOString()
        };

        users.push(newUser);
        await writeData('users', users);

        const { password: _, ...userWithoutPassword } = newUser;
        res.status(201).json({
            ...userWithoutPassword,
            token: generateToken(newUser.id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Utilizador e password são obrigatórios' });
        }

        const users = await readData('users');
        const user = users.find(u => u.username === username);

        if (!user) {
            return res.status(401).json({ message: 'Utilizador não encontrado' });
        }

        if (user.banned) {
            return res.status(403).json({ message: 'Utilizador banido' });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        
        if (!passwordMatch) {
            return res.status(401).json({ message: 'Password inválida' });
        }

        const { password: _, ...userWithoutPassword } = user;
        res.json({
            ...userWithoutPassword,
            token: generateToken(user.id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const logout = (req, res) => {
    res.json({ message: 'Logout efetuado com sucesso' });
};
