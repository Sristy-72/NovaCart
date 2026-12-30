import { z } from "zod";

const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = z.flattenError(result.error);

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.fieldErrors,
        formErrors: errors.formErrors,
      });
    }

    req.body = result.data;

    next();
  };
};

export default validate;
