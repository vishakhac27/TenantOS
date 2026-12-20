import mongoose from 'mongoose';
import tenantSchemas from '../models/tenant/index.js';
import { DB_NAME_PATTERN } from '../config/tenantRules.js';

export function getTenantDb({ dbName }) {
  if (!DB_NAME_PATTERN.test(dbName)) throw new Error('Invalid tenant database name');

  // Use the existing connection if it exists, otherwise create a new one
  const conn = mongoose.connection.useDb(dbName, { useCache: true });

  for (const [name, schema] of Object.entries(tenantSchemas)) {
    if (!conn.models[name]) conn.model(name, schema); // Register the model only if it hasn't been registered yet
  }
  return conn;
}