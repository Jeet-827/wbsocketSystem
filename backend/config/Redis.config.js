import { createClient } from 'redis';

const client = createClient({
    url: process.env.REDIS_URL 
});

client.on('error', (err) => console.error('Redis Client Error:', err));

export const connectRedis = async () => {
    try {
        await client.connect();
        console.log('Redis connected successfully');
    } catch (error) {
        console.error('Redis connection failed:', error);
    }
};

export default client;
