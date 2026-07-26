import express from 'express';
import { handleSendEmail, ContactController } from './contact.controller';
import { validateRequest } from '../../app/middleWares/validationRequest';
import { ContactValidation } from './contact.validation';
import auth from '../../app/middleWares/auth';
import { Role } from '@prisma/client';

const router = express.Router();

// Public contact submission
router.post(
  '/',
  validateRequest(ContactValidation.createContactSchema),
  ContactController.createContactMessage
);

// Admin contact message management APIs
router.get('/', auth(Role.ADMIN), ContactController.getAllContactMessages);
router.get('/unread-count', auth(Role.ADMIN), ContactController.getUnreadCount);
router.get('/:id', auth(Role.ADMIN), ContactController.getSingleContactMessage);

router.post(
  '/:id/reply',
  auth(Role.ADMIN),
  validateRequest(ContactValidation.replyContactSchema),
  ContactController.replyToContactMessage
);

router.patch('/:id/read', auth(Role.ADMIN), ContactController.markAsRead);
router.delete('/:id', auth(Role.ADMIN), ContactController.deleteContactMessage);

export const MailRoutes = router;
export const ContactRoutes = router;
