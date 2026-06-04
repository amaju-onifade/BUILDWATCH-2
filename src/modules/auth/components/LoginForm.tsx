'use client'

import { useActionState } from 'react'
import { ownerLoginAction } from '../actions/authActions'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

const initialState = {
  error: '',
  success: false,
  redirect: ''
}

export function LoginForm() {
  const router = useRouter()
  // React 19 useActionState replaces useFormState
  const [state, formAction, isPending] = useActionState(ownerLoginAction, initialState)

  useEffect(() => {
    if (state.success && state.redirect) {
      router.push(state.redirect)
    }
  }, [state, router])

  return (
    <form action={formAction}>
      <Input 
        label="Email address"
        type="email" 
        name="email" 
        required 
        placeholder="owner@example.com"
      />
      <Input 
        label="Password"
        type="password" 
        name="password" 
        required 
        placeholder="Enter your password"
      />
      
      {state.error && <p style={{ color: 'var(--color-error)', fontSize: 'var(--typography-body-small-font-size)', marginBottom: 'var(--space-md)' }}>{state.error}</p>}
      
      <Button type="submit" fullWidth disabled={isPending}>
        {isPending ? 'Signing in...' : 'Sign In'}
      </Button>
    </form>
  )
}
