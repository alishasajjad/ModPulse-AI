const mongoose = require('mongoose')

const moderatorNoteSchema = new mongoose.Schema(
  {
    noteId: { type: String, unique: true, index: true },
    entityType: {
      type: String,
      enum: ['queue', 'moderation_log', 'alert', 'threat', 'user'],
      required: true,
    },
    entityId: { type: String, required: true, index: true },
    moderatorId: { type: String, default: 'mod_1' },
    moderatorName: { type: String, default: 'Moderator' },
    subreddit: { type: String, index: true },
    content: { type: String, required: true, maxlength: 5000 },
    isInternal: { type: Boolean, default: true },
  },
  { timestamps: true },
)

moderatorNoteSchema.index({ entityType: 1, entityId: 1, createdAt: -1 })

const ModeratorNote = mongoose.model('ModeratorNote', moderatorNoteSchema)

module.exports = ModeratorNote
