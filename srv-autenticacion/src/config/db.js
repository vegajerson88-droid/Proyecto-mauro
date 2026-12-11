import postgres from 'postgres';
export const sql = process.env.DATABASE_URL ? postgres(process.env.DATABASE_URL,{ssl:'require',prepare:false}) : null;
