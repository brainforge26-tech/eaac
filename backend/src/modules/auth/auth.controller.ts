import { JwtPayload } from 'jsonwebtoken';
import { catchAsync } from '../../app/helper/catchAsync';
import { sendResponse } from '../../app/shared/sendResponse';
import { AuthService } from './auth.service';
import httpStatus from 'http-status';
import ApiError from '../../app/error/ApiError';
const isProduction = process.env.NODE_ENV === 'production';

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? ('none' as const) : ('lax' as const),
  path: '/',
  ...(isProduction && { domain: process.env.COOKIE_DOMAIN || '.shikhonacademy.com' })
};

const registerUser = catchAsync(async (req, res) => {
  // Extract avatar from uploaded file if exists
  let avatar = null;
  if (req.file) {
    avatar = (req.file as any).path; // Cloudinary URL
  }

  const payload = {
    ...req.body,
    avatar,
  };

  const result = await AuthService.authRegisterInToDB(payload);

  res.cookie('bf_access_token', result.accessToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Student registered successfully',
    data: {
      user: result.user,
      accessToken: result.accessToken, // Include token in response
    },
  });
});

const logingUser = catchAsync(async (req, res) => {

  const result = await AuthService.authLogingInToDb(req.body);

  res.cookie('bf_access_token', result.accessToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.cookie('refreshToken', result.refreshToken, {
    ...cookieOptions,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Login successful',
    data: {
      user: result.user,
      accessToken: result.accessToken, // Include token in response
      refreshToken: result.refreshToken,
    },
  });
});


const refeshToken = catchAsync(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;

  if (!token) {
    res.clearCookie('bf_access_token', cookieOptions);
    res.clearCookie('refreshToken', cookieOptions);
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Refresh token is required');
  }

  try {
    const result = await AuthService.refeshTokenInToForDb(token);

    res.cookie('bf_access_token', result.accessToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: 'Access token refreshed',
      data: result,
    });
  } catch (error) {
    res.clearCookie('bf_access_token', cookieOptions);
    res.clearCookie('refreshToken', cookieOptions);
    throw error;
  }
});

const cheangePassword = catchAsync(async (req, res) => {
  const user = req.user as JwtPayload;
  await AuthService.chengePasswordForDb(user, req.body);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Password changed successfully',
  });
});

const getAuthStatus = catchAsync(async (req, res) => {
  const user = req.user as JwtPayload;
  
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Authentication status',
    data: {
      authenticated: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
});

const logout = catchAsync(async (req, res) => {
  // Clear both access token and refresh token cookies
  res.clearCookie('bf_access_token', {
    ...cookieOptions,
  });

  res.clearCookie('refreshToken', {
    ...cookieOptions,
  });

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Logged out successfully',
  });
});

export const AuthController = {
  registerUser,
  logingUser,
  refeshToken,
  cheangePassword,
  getAuthStatus,
  logout,
};
