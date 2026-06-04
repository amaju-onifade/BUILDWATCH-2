/**
 * Environment variable validation and configuration helper.
 * Throws early at import time if required variables are missing.
 */
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `[config] Missing required environment variable: ${name}. ` +
      `Check .env.local (development) or Vercel project settings (production).`
    );
  }
  return value;
}

export const config = {
  // Database
  databaseUrl: requireEnv('DATABASE_URL'),

  // Auth
  jwtSecret: requireEnv('JWT_SECRET'),

  // Flutterwave
  flwClientId: requireEnv('FLW_CLIENT_ID'),
  flwClientSecret: requireEnv('FLW_CLIENT_SECRET'),
  flwSecretHash: requireEnv('FLW_SECRET_HASH'),

  // DeepSeek
  deepseekApiKey: requireEnv('DEEPSEEK_API_KEY'),

  // Cloudflare R2
  r2AccountId: requireEnv('R2_ACCOUNT_ID'),
  r2AccessKeyId: requireEnv('R2_ACCESS_KEY_ID'),
  r2SecretAccessKey: requireEnv('R2_SECRET_ACCESS_KEY'),
  r2BucketName: requireEnv('R2_BUCKET_NAME'),

  // Email
  resendApiKey: requireEnv('RESEND_API_KEY'),

  // App
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  isProd: process.env.NODE_ENV === 'production',
} as const;
