import { Request, Response } from 'express';
import { getAccountsCollection } from '../db/connection';
import { 
  CreateOrUpdateAccountPayload, 
  Account,
  createAccountValidationSchema,
  updateAccountValidationSchema
} from '../schemas/account.schema';
import { ObjectId } from 'mongodb';
import { ZodError } from 'zod';

/**
 * Create a new account
 */
export const createAccount = async (req: Request, res: Response): Promise<void> => {
  try {
    const payload = req.body as CreateOrUpdateAccountPayload;
    
    // Validate that createdAt and updatedAt are not in the payload
    createAccountValidationSchema.parse(payload);
    
    // Add timestamps
    const now = new Date();
    const account: Omit<Account, '_id'> = {
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
    
    // Save to database
    const collection = getAccountsCollection();
    const result = await collection.insertOne(account);
    
    // Return created account
    const createdAccount = {
      _id: result.insertedId,
      ...account,
    };
    
    res.status(201).json({
      success: true,
      data: createdAccount,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        errors: error.errors.map((err) => ({
          path: err.path.join('.'),
          message: err.message,
          code: err.code,
        })),
      });
      return;
    }
    
    console.error('Error creating account:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Update an existing account
 */
export const updateAccount = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const payload = req.body as CreateOrUpdateAccountPayload;
    
    // Validate that createdAt is not in the payload
    updateAccountValidationSchema.parse(payload);
    
    // Validate ObjectId
    if (!ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid account ID',
      });
      return;
    }
    
    // Update timestamp
    const updateData = {
      ...payload,
      updatedAt: new Date(),
    };
    
    // Update in database
    const collection = getAccountsCollection();
    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: 'after' }
    );
    
    if (!result) {
      res.status(404).json({
        success: false,
        message: 'Account not found',
      });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        errors: error.errors.map((err) => ({
          path: err.path.join('.'),
          message: err.message,
          code: err.code,
        })),
      });
      return;
    }
    
    console.error('Error updating account:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Get account statistics
 * Returns count of each account scope
 */
export const getAccountStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const collection = getAccountsCollection();
    
    // Use MongoDB aggregation to count by scope
    const stats = await collection.aggregate([
      {
        $group: {
          _id: '$scope',
          count: { $sum: 1 }
        }
      }
    ]).toArray();
    
    // Transform to required structure
    const result = {
      accounts: 0,
      prospects: 0,
      children: 0,
    };
    
    stats.forEach((stat) => {
      if (stat._id === 'account') {
        result.accounts = stat.count;
      } else if (stat._id === 'prospect') {
        result.prospects = stat.count;
      } else if (stat._id === 'child') {
        result.children = stat.count;
      }
    });
    
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error getting account stats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

