import type { User } from './types';

// This file is now DEPRECATED and no longer used as the source of truth.
// The user/wallet list is managed dynamically in localStorage via TransactionContext.
// The initial users are now defined in TransactionContext.
export const registeredUsers: User[] = [];
