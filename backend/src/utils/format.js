'use strict';

function toIdString(v) {
  if (v == null) return v;
  try {
    return typeof v.toString === 'function' ? v.toString() : String(v);
  } catch (_) {
    return String(v);
  }
}

function toPublicId(doc) {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  if (Object.prototype.hasOwnProperty.call(obj, '_id')) {
    obj.id = toIdString(obj._id);
    delete obj._id;
  }
  return obj;
}

module.exports = { toPublicId, toIdString };
