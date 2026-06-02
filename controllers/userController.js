import { readData, writeData, getNextId } from '../config/db.js';

export const getUsers = async (req, res) => {
    try {
        const users = await readData('users');
        const follows = await readData('follows');
        
        const followingIds = follows
            .filter(f => f.follower_id === req.user.id)
            .map(f => f.following_id);

        const usersSafe = users
            .filter(u => u.id !== req.user.id && !u.banned)
            .map(({ password, ...u }) => ({
                ...u,
                isFollowing: followingIds.includes(u.id)
            }));
        
        res.json(usersSafe);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteUser = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Apenas administradores podem apagar utilizadores' });
        }

        let users = await readData('users');
        const userIndex = users.findIndex(u => u.id === parseInt(req.params.id));
        
        if (userIndex === -1) return res.status(404).json({ message: 'Utilizador não encontrado' });

        users.splice(userIndex, 1);
        await writeData('users', users);
        res.json({ message: 'Utilizador removido' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const banUser = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Apenas administradores podem banir utilizadores' });
        }

        let users = await readData('users');
        const userIndex = users.findIndex(u => u.id === parseInt(req.params.id));
        
        if (userIndex === -1) return res.status(404).json({ message: 'Utilizador não encontrado' });

        users[userIndex].banned = true;
        await writeData('users', users);
        res.json({ message: 'Utilizador banido' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const followUser = async (req, res) => {
    try {
        const followerId = req.user.id;
        const followingId = parseInt(req.params.id);

        if (followerId === followingId) return res.status(400).json({ message: 'Não podes seguir-te a ti mesmo' });

        let follows = await readData('follows');
        const existingFollowIndex = follows.findIndex(f => f.follower_id === followerId && f.following_id === followingId);

        if (existingFollowIndex !== -1) {
            follows.splice(existingFollowIndex, 1);
            await writeData('follows', follows);
            return res.json({ message: 'Deixaste de seguir', isFollowing: false });
        }

        follows.push({ id: getNextId(follows), follower_id: followerId, following_id: followingId });
        await writeData('follows', follows);
        res.json({ message: 'Seguindo com sucesso', isFollowing: true });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
