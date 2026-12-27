import pino from 'pino';
export default pino({ level: process.env.NODE_ENV === 'test' ? 'silent' : 'info' });
