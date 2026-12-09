// utils/schemaOptions.js
// Base options applied to every Mongoose schema for consistency.

function baseSchemaOptions(collectionName) {
  return {
    timestamps: true,
    versionKey: false,
    collection: collectionName,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        // Never expose password hashes even if a query accidentally selects them.
        delete ret.passwordHash;
        return ret;
      },
    },
    toObject: { virtuals: true },
  };
}

module.exports = { baseSchemaOptions };
