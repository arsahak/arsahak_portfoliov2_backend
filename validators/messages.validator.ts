import { body } from "express-validator";

export const submitContactMessageRules = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must contain between 2 and 100 characters"),
  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email address is required")
    .isLength({ max: 200 })
    .withMessage("Email cannot exceed 200 characters"),
  body("phone")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 40 })
    .withMessage("Phone number cannot exceed 40 characters"),
  body("projectName")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 120 })
    .withMessage("Project name cannot exceed 120 characters"),
  body("projectType")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 120 })
    .withMessage("Project type cannot exceed 120 characters"),
  body("message")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Message cannot exceed 2000 characters"),
];
