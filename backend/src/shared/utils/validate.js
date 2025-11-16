'use strict';

const mongoose = require('mongoose');

/**
 * Validates if a string is a valid MongoDB ObjectId
 */
function isValidObjectId(id) {
  if (!id || typeof id !== 'string') return false;
  return mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id;
}

/**
 * Validates if a string is a valid Ethereum address
 */
function isValidEthereumAddress(address) {
  if (!address || typeof address !== 'string') return false;
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Validates if a string is a valid Ethereum transaction hash
 */
function isValidTransactionHash(hash) {
  if (!hash || typeof hash !== 'string') return false;
  return /^0x[a-fA-F0-9]{64}$/.test(hash);
}

/**
 * Validates and sanitizes a numeric value
 */
function isValidNumber(value, options = {}) {
  const { min = -Infinity, max = Infinity, allowNull = false } = options;
  
  if (value === null || value === undefined || value === '') {
    return allowNull;
  }
  
  const num = Number(value);
  if (isNaN(num)) return false;
  if (!isFinite(num)) return false;
  if (num < min || num > max) return false;
  
  return true;
}

/**
 * Escapes special regex characters in a string
 */
function escapeRegex(str) {
  if (!str || typeof str !== 'string') return '';
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Validates if a string is safe (alphanumeric with basic allowed chars)
 */
function isSafeString(str, options = {}) {
  const { maxLength = 1000, allowSpaces = true, allowCommas = false } = options;
  
  if (!str || typeof str !== 'string') return false;
  if (str.length > maxLength) return false;
  
  let pattern = '^[a-zA-Z0-9_-';
  if (allowSpaces) pattern += ' ';
  if (allowCommas) pattern += ',';
  pattern += ']+$';
  
  return new RegExp(pattern).test(str);
}

/**
 * Validates a date string
 */
function isValidDateString(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return false;
  const date = new Date(dateStr);
  return date instanceof Date && !isNaN(date.getTime());
}

module.exports = {
  isValidObjectId,
  isValidEthereumAddress,
  isValidTransactionHash,
  isValidNumber,
  escapeRegex,
  isSafeString,
  isValidDateString
};
