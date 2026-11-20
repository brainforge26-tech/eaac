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
    if (
      origin.startsWith('http://localhost') ||
      origin.startsWith('https://localhost') ||
      origin.startsWith('capacitor://') ||
      origin.startsWith('ionic://') ||
      origin.endsWith('.vercel.app') ||
      origin.endsWith('dohsedu.com') ||
      origin.endsWith('shikhonacademy.com')
    ) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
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
