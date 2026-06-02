import { readData, writeData, getNextId } from '../config/db.js';

export const getConversations = async (req, res) => {
    try {
        const messages = await readData('messages');
        const userId = req.user.id;
        const users = await readData('users');

        const conversations = {};
        
        messages.forEach(msg => {
            if (msg.sender_id === userId || msg.receiver_id === userId) {
                const otherId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id;
                if (!conversations[otherId]) {
                    conversations[otherId] = {
                        user_id: otherId,
                        last_message: msg.content,
                        last_message_time: msg.created_at,
                        unread: msg.receiver_id === userId && !msg.read
                    };
                } else {
                    if (new Date(msg.created_at) > new Date(conversations[otherId].last_message_time)) {
                        conversations[otherId].last_message = msg.content;
                        conversations[otherId].last_message_time = msg.created_at;
                        conversations[otherId].unread = msg.receiver_id === userId && !msg.read;
                    }
                }
            }
        });

        const result = Object.values(conversations).map(conv => {
            const user = users.find(u => u.id === conv.user_id);
            return {
                ...conv,
                username: user?.username,
                email: user?.email
            };
        });

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getMessages = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUserId = req.user.id;
        const messages = await readData('messages');
        const users = await readData('users');

        const conversation = messages
            .filter(m => 
                (m.sender_id === currentUserId && m.receiver_id === parseInt(userId)) ||
                (m.sender_id === parseInt(userId) && m.receiver_id === currentUserId)
            )
            .map(m => {
                const sender = users.find(u => u.id === m.sender_id);
                return {
                    ...m,
                    sender_username: sender?.username
                };
            })
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

        res.json(conversation);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const sendMessage = async (req, res) => {
    try {
        const { receiver_id, content } = req.body;
        const sender_id = req.user.id;

        if (!content || !receiver_id) {
            return res.status(400).json({ message: 'Conteúdo e receptor são obrigatórios' });
        }

        let messages = await readData('messages');
        const newMessage = {
            id: getNextId(messages),
            sender_id,
            receiver_id: parseInt(receiver_id),
            content,
            read: false,
            created_at: new Date().toISOString()
        };

        messages.push(newMessage);
        await writeData('messages', messages);

        res.status(201).json(newMessage);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const markAsRead = async (req, res) => {
    try {
        const { messageId } = req.params;
        let messages = await readData('messages');

        const messageIndex = messages.findIndex(m => m.id === parseInt(messageId));
        if (messageIndex === -1) {
            return res.status(404).json({ message: 'Mensagem não encontrada' });
        }

        messages[messageIndex].read = true;
        await writeData('messages', messages);

        res.json(messages[messageIndex]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
