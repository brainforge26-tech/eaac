import express, { Application, NextFunction, Request, Response } from 'express';
import cors from 'cors';
import router from './app/routers';
import globalErrorHandler from './app/middleWares/globalErrorHandler';
import httpStatus from 'http-status';
import cookeParser from 'cookie-parser';

const app: Application = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ 
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);

    // Production domains are always allowed
    if (origin.endsWith('.vercel.app') || origin.endsWith('dohsedu.com')) {
      return callback(null, true);
    }

    // Localhost / Local IPs are only allowed outside of production
    if (process.env.NODE_ENV !== 'production') {
      if (origin.startsWith('http://localhost:') || 
          origin.startsWith('http://127.0.0.1:') ||
          origin.startsWith('http://172.')) {
        return callback(null, true);
      }
    }

    callback(new Error('Not allowed by CORS'));
  }, 
  credentials: true 
}));


app.use(cookeParser());

app.get('/', (req: Request, res: Response) => {
  res.send({
    message: 'Coaching Center server is Running',
  });
});

app.use('/api', router);

app.use(globalErrorHandler);

app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(httpStatus.NOT_FOUND).json({
    success: false,
    message: 'API NOT FOUND',
    error: {
      path: req.originalUrl,
      message: 'Your Requested Path Is Not Found',
    },
  });
});

export default app;
