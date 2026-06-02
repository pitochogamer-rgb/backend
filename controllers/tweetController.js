import { readData, writeData, getNextId } from '../config/db.js';

export const createTweet = async (req, res) => {
    try {
        const { content } = req.body;
        const tweets = await readData('tweets');
        
        const newTweet = {
            id: getNextId(tweets),
            content,
            image_url: req.file ? `/uploads/${req.file.filename}` : null,
            user_id: req.user.id,
            created_at: new Date().toISOString()
        };

        tweets.push(newTweet);
        await writeData('tweets', tweets);
        res.status(201).json(newTweet);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getFeed = async (req, res) => {
    try {
        const tweets = await readData('tweets');
        const follows = await readData('follows');
        const users = await readData('users');
        const comments = await readData('comments');
        const likes = await readData('likes');

        const followingIds = follows
            .filter(f => f.follower_id === req.user.id)
            .map(f => f.following_id);
        
        followingIds.push(req.user.id);

        const feed = tweets
            .map(t => {
                const user = users.find(u => u.id === t.user_id);
                const tweetComments = comments
                    .filter(c => c.tweet_id === t.id)
                    .map(c => {
                        const cUser = users.find(u => u.id === c.user_id);
                        return { ...c, User: { username: cUser ? cUser.username : 'Desconhecido' } };
                    });
                
                const tweetLikes = likes.filter(l => l.tweet_id === t.id);
                const isLiked = tweetLikes.some(l => l.user_id === req.user.id);
                
                return { 
                    ...t, 
                    User: { username: user ? user.username : 'Desconhecido' },
                    Comments: tweetComments,
                    likes: tweetLikes.length,
                    isLiked: isLiked
                };
            })
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        res.json(feed);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteTweet = async (req, res) => {
    try {
        let tweets = await readData('tweets');
        const tweetIndex = tweets.findIndex(t => t.id === parseInt(req.params.id));
        
        if (tweetIndex === -1) return res.status(404).json({ message: 'Tweet não encontrado' });

        const tweet = tweets[tweetIndex];
        if (tweet.user_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Não autorizado' });
        }

        tweets.splice(tweetIndex, 1);
        await writeData('tweets', tweets);
        res.json({ message: 'Tweet removido' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const likeTweet = async (req, res) => {
    try {
        let likes = await readData('likes');
        const tweetId = parseInt(req.params.id);
        const userId = req.user.id;

        const existingLikeIndex = likes.findIndex(l => l.tweet_id === tweetId && l.user_id === userId);

        if (existingLikeIndex !== -1) {
            likes.splice(existingLikeIndex, 1);
            await writeData('likes', likes);
            return res.json({ message: 'Like removido', isLiked: false });
        }

        likes.push({ id: getNextId(likes), tweet_id: tweetId, user_id: userId });
        await writeData('likes', likes);
        res.json({ message: 'Tweet gostado', isLiked: true });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
