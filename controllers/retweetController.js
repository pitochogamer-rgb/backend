import { readData, writeData, getNextId } from '../config/db.js';

export const retweetTweet = async (req, res) => {
    try {
        const { tweetId } = req.params;
        const userId = req.user.id;
        const tweets = await readData('tweets');
        const retweets = await readData('retweets');

        const tweet = tweets.find(t => t.id === parseInt(tweetId));
        if (!tweet) {
            return res.status(404).json({ message: 'Tweet não encontrado' });
        }

        const existingRetweet = retweets.find(
            r => r.tweet_id === parseInt(tweetId) && r.user_id === userId
        );

        if (existingRetweet) {
            const index = retweets.findIndex(r => r.id === existingRetweet.id);
            retweets.splice(index, 1);
            await writeData('retweets', retweets);
            return res.json({ message: 'Retweet removido', isRetweeted: false });
        }

        const newRetweet = {
            id: getNextId(retweets),
            tweet_id: parseInt(tweetId),
            user_id: userId,
            created_at: new Date().toISOString()
        };

        retweets.push(newRetweet);
        await writeData('retweets', retweets);

        res.json({ message: 'Retweet realizado', isRetweeted: true });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getRetweetCount = async (req, res) => {
    try {
        const { tweetId } = req.params;
        const retweets = await readData('retweets');

        const count = retweets.filter(r => r.tweet_id === parseInt(tweetId)).length;
        res.json({ count });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
