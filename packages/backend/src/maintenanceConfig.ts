/**
 * Maintenance Mode Configuration
 * 
 * Controls via environment variable:
 * - MAINTENANCE_MODE=true/false
 */
import dotenv from 'dotenv';
dotenv.config();

export const MAINTENANCE_MODE = process.env.MAINTENANCE_MODE === 'true';
