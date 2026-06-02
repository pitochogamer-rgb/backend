import { readData, writeData, getNextId } from '../config/db.js';

export const createComment = async (req, res) => {
    try {
        const { content, tweet_id } = req.body;
        let comments = await readData('comments');
        
        const newComment = {
            id: getNextId(comments),
            content,
            tweet_id: parseInt(tweet_id),
            user_id: req.user.id,
            created_at: new Date().toISOString()
        };

        comments.push(newComment);
        await writeData('comments', comments);
        res.status(201).json(newComment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
