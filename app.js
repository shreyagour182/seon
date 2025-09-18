import morgan from 'morgan';
import express from 'express';
import connect from '././db/db.js';
import userRoutes from './routes/user.routes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import projectRoutes from './routes/project.routes.js';
import aiRoutes from './routes/ai.routes.js';

connect();//db connection

const app = express();//app initiation

app.use(morgan('dev'));

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.use(cookieParser());


app.use((req, res, next) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    next();
});


app.use('/users' , userRoutes);
app.use('/projects' , projectRoutes);
app.use('/ai', aiRoutes);


app.get('/',(req,res)=>{//default route
    res.send('hello world');
});



export default app;
