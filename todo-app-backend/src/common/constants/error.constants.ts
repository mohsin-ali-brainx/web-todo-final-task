export const ERROR_MESSAGES = {
  EMAIL_ALREADY_EXISTS: 'Email already registered',
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_NOT_VERIFIED: 'Please verify your email before logging in',
  EMAIL_ALREADY_VERIFIED: 'Email is already verified',
  INVALID_VERIFY_TOKEN: 'Invalid or expired verification token',
  INVALID_RESET_TOKEN: 'Invalid or expired reset token',
  USER_NOT_FOUND: 'User not found',
  INVALID_REFRESH_TOKEN: 'Invalid refresh token',

  TODO_NOT_FOUND: 'Todo not found',
  TODO_ACCESS_DENIED: 'Access denied to this todo',
  TODO_EDIT_FORBIDDEN: 'You do not have permission to edit this todo',
  TODO_DELETE_FORBIDDEN: 'Only the owner can delete this todo',

  ALREADY_COLLABORATOR: 'User is already a collaborator',
  CANNOT_INVITE_OWNER: 'Cannot invite the todo owner',
  COLLABORATOR_NOT_FOUND: 'Collaborator not found',
  INVITE_NOT_FOUND: 'No pending invitation found for this todo',
  INVITE_ALREADY_ACCEPTED: 'Invitation already accepted',
  INVITE_TODO_ID_MISMATCH: 'Todo ID in body does not match route',
  INVITE_OWNER_ONLY: 'Only the owner can invite collaborators',
  INVITE_REMOVE_OWNER_ONLY: 'Only the owner can remove collaborators',
  INVITE_EMAIL_OR_USERNAME: 'Either email or username must be provided',
  INVITE_USER_NOT_FOUND_EMAIL: 'User not found with this email',
  INVITE_USER_NOT_FOUND_USERNAME: 'User not found with this username',

  CATEGORY_NOT_FOUND: 'Category not found',
  CATEGORY_ACCESS_DENIED: 'Access denied to this category',

  NOTIFICATION_NOT_FOUND: 'Notification not found',

  FORBIDDEN: 'You do not have permission',
  INTERNAL_ERROR: 'Internal server error',
  TOKEN_EXPIRED: 'Token has expired',
  INVALID_TOKEN: 'Invalid token',
} as const;

export const SUCCESS_MESSAGES = {
  EMAIL_VERIFIED: 'Email verified successfully',
  VERIFICATION_RESENT: 'Verification email sent',
  PASSWORD_RESET: 'Password reset successfully',
  RESET_EMAIL_SENT: 'If this email exists, a reset link has been sent',
  INVITE_SENT: 'Invitation sent successfully',
  INVITE_ACCEPTED: 'Invitation accepted',
  LOGGED_OUT: 'Logged out successfully',
  DELETED: 'Deleted successfully',
  SIGNUP_COMPLETE:
    'Account created. Please verify your email before logging in.',
} as const;
