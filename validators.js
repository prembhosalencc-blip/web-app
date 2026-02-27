const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().required().max(50),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const noteSchema = Joi.object({
  title: Joi.string().required().max(100),
  description: Joi.string().required().max(5000),
  tags: Joi.array().items(Joi.string()),
  color: Joi.string(),
  isPinned: Joi.boolean(),
});

const eventSchema = Joi.object({
  title: Joi.string().required().max(100),
  description: Joi.string().max(1000),
  date: Joi.date().required(),
  startTime: Joi.string().required(),
  endTime: Joi.string().required(),
  reminder: Joi.string().valid('none', '5min', '15min', '30min', '1hour', '1day'),
  category: Joi.string().valid('work', 'personal', 'birthday', 'meeting', 'other'),
  location: Joi.string(),
  priority: Joi.string().valid('low', 'medium', 'high'),
});

module.exports = {
  registerSchema,
  loginSchema,
  noteSchema,
  eventSchema,
};