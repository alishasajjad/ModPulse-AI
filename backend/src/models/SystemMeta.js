const mongoose = require('mongoose')

const systemMetaSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    value: { type: mongoose.Schema.Types.Mixed },
    version: { type: Number, default: 1 },
    completedAt: { type: Date },
  },
  { timestamps: true },
)

const SystemMeta = mongoose.model('SystemMeta', systemMetaSchema)

module.exports = SystemMeta
