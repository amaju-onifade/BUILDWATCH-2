'use client'

import { useActionState } from 'react'
import { redeemInviteAction } from '../actions/authActions'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

const initialState = {
  error: '',
  success: false,
  redirect: ''
}

export function InviteForm({ token }: { token: string }) {
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(redeemInviteAction, initialState)

  useEffect(() => {
    if (state.success && state.redirect) {
      router.push(state.redirect)
    }
  }, [state, router])

  return (
    <form action={formAction}>
      <input type="hidden" name="token" value={token} />
      
      <Input 
        label="Full Name"
        type="text" 
        name="fullName" 
        required 
        placeholder="Enter your name"
      />
      <Input 
        label="Phone Number (Optional)"
        type="tel" 
        name="phone" 
        placeholder="+234..."
      />
      
      {/* Proxy / Contractor might not need a password in the simplest version 
          but SKILL.md specs redeemInvite to take a password. We'll include it. */}
      <Input 
        label="Set a Password"
        type="password" 
        name="password" 
        required 
        placeholder="Create a password to sign in later"
      />
      
      {state.error && <p style={{ color: 'var(--color-error)', fontSize: 'var(--typography-body-small-font-size)', marginBottom: 'var(--space-md)' }}>{state.error}</p>}
      
      <Button type="submit" fullWidth disabled={isPending}>
        {isPending ? 'Accepting Invite...' : 'Accept Invite'}
      </Button>
    </form>
  )
}
