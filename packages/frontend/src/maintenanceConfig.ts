/**
 * Maintenance Mode Configuration
 * 
 * Controls via environment variable:
 * - Local (.env.local): VITE_MAINTENANCE_MODE=true
 * - Production (Vercel): VITE_MAINTENANCE_MODE=false (or not set)
 * 
 * When MAINTENANCE_MODE is true:
 * - Disables redirect to main website for non-project URLs
 * - Allows local development without database
 */

// Default to false (production mode) if env var is not set
export const MAINTENANCE_MODE = import.meta.env.VITE_MAINTENANCE_MODE === 'true';
