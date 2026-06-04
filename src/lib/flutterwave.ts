import { config } from './config'
import { logger } from './logger'

/**
 * Flutterwave OAuth Token Manager (Singleton)
 * Manages the access token for the Flutterwave API with proactive refresh.
 */
class FlutterwaveAuth {
  private static instance: FlutterwaveAuth
  private accessToken: string | null = null
  private expiresAt: number | null = null

  private constructor() {}

  public static getInstance(): FlutterwaveAuth {
    if (!FlutterwaveAuth.instance) {
      FlutterwaveAuth.instance = new FlutterwaveAuth()
    }
    return FlutterwaveAuth.instance
  }

  /**
   * Gets a valid access token, refreshing it if necessary.
   */
  public async getAccessToken(): Promise<string> {
    if (this.accessToken && this.expiresAt && Date.now() < this.expiresAt - 60000) {
      return this.accessToken
    }

    return this.refreshAccessToken()
  }

  private async refreshAccessToken(): Promise<string> {
    logger.info('Refreshing Flutterwave access token', { module: 'payments' })

    try {
      // NOTE: Using the futuristic Flutterwave OAuth endpoint as per implementation plan v1.2
      const response = await fetch('https://api.flutterwave.com/v3/oauth/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: config.flwClientId,
          client_secret: config.flwClientSecret,
          grant_type: 'client_credentials',
        }),
      })

      if (!response.ok) {
        const error = await response.text()
        throw new Error(`Flutterwave Auth Failed: ${error}`)
      }

      const data = await response.json()
      this.accessToken = data.access_token
      this.expiresAt = Date.now() + (data.expires_in * 1000)

      return this.accessToken!
    } catch (err) {
      logger.error('Failed to refresh Flutterwave token', {
        module: 'payments',
        error: { message: (err as Error).message }
      })
      throw err
    }
  }
}

export const flwAuth = FlutterwaveAuth.getInstance()
