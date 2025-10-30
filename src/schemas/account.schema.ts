import { z } from 'zod';

export const baseModelSchema = z.object({
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const accountScopeEnum = z.enum(['account', 'prospect', 'child']);

export const createOrUpdateAccountPayloadSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  scope: accountScopeEnum,
});

export const accountSchema = createOrUpdateAccountPayloadSchema.merge(baseModelSchema).extend({
  _id: z.any().optional(),
});

export type BaseModel = z.infer<typeof baseModelSchema>;
export type AccountScope = z.infer<typeof accountScopeEnum>;
export type CreateOrUpdateAccountPayload = z.infer<typeof createOrUpdateAccountPayloadSchema>;
export type Account = z.infer<typeof accountSchema>;

export const createAccountValidationSchema = createOrUpdateAccountPayloadSchema.refine(
  (data) => !('updatedAt' in data),
  {
    message: 'updatedAt should not be provided when creating an account',
    path: ['updatedAt'],
  }
).refine(
  (data) => !('createdAt' in data),
  {
    message: 'createdAt should not be provided when creating an account',
    path: ['createdAt'],
  }
);

export const updateAccountValidationSchema = createOrUpdateAccountPayloadSchema.refine(
  (data) => !('createdAt' in data),
  {
    message: 'createdAt should not be provided when updating an account',
    path: ['createdAt'],
  }
);

