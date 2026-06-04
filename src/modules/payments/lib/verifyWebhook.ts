import crypto from 'crypto'
import { config } from '@/lib/config'

/**
 * Verifies the Flutterwave webhook signature using HMAC-SHA256.
 */
export function verifyFlutterwaveSignature(
  rawBody: string,
  signature: string | null
): boolean {
  if (!signature) return false
  
  const hash = crypto
    .createHmac('sha256', config.flwSecretHash)
    .update(rawBody)
    .digest('hex')

  try {
    return crypto.timingSafeEqual(
      Buffer.from(hash),
      Buffer.from(signature)
    )
  } catch {
    return false
  }
}
