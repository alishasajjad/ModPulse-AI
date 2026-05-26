const mongoose = require('mongoose')

const ROLES = ['super_admin', 'moderator', 'analyst', 'viewer']

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, select: false },
    displayName: { type: String, trim: true },
    avatarUrl: { type: String },
    role: { type: String, enum: ROLES, default: 'moderator', index: true },
    isActive: { type: Boolean, default: true },
    isEmailVerified: { type: Boolean, default: false },
    lastLoginAt: { type: Date },
    lastActiveAt: { type: Date },
    isOnline: { type: Boolean, default: false },
    reddit: {
      id: { type: String, index: true, sparse: true },
      username: { type: String },
      accessToken: { type: String, select: false },
      refreshToken: { type: String, select: false },
      tokenExpiresAt: { type: Date },
      scopes: [{ type: String }],
      connectedAt: { type: Date },
    },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    preferences: {
      theme: { type: String, enum: ['dark', 'light', 'system'], default: 'dark' },
      emailNotifications: { type: Boolean, default: true },
      pushNotifications: { type: Boolean, default: true },
    },
    permissions: [{ type: String }],
  },
  { timestamps: true },
)

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    email: this.email,
    displayName: this.displayName || this.email.split('@')[0],
    avatarUrl: this.avatarUrl,
    role: this.role,
    isActive: this.isActive,
    isEmailVerified: this.isEmailVerified,
    lastLoginAt: this.lastLoginAt,
    lastActiveAt: this.lastActiveAt,
    isOnline: this.isOnline,
    reddit: this.reddit?.username
      ? { username: this.reddit.username, connectedAt: this.reddit.connectedAt }
      : null,
    preferences: this.preferences,
    createdAt: this.createdAt,
  }
}

const User = mongoose.model('User', userSchema)

module.exports = User
