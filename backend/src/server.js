import 'dotenv/config';import app from './app.js';import {prisma} from './config/db.js';
if(!process.env.DATABASE_URL||!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32){console.error('DATABASE_URL et JWT_SECRET (32 caractères minimum) sont requis.');process.exit(1);}
const port=Number(process.env.PORT||5000);const server=app.listen(port,'0.0.0.0',()=>console.log(`API prête sur http://localhost:${port}/api`));
const shutdown=async()=>{server.close();await prisma.$disconnect();process.exit(0);};process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
