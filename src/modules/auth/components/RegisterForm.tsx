'use client'

import { useActionState } from 'react'
import { ownerRegisterAction } from '../actions/authActions'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

const initialState = {
  error: '',
  success: false,
  redirect: ''
}

export function RegisterForm() {
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(ownerRegisterAction, initialState)

  useEffect(() => {
    if (state.success && state.redirect) {
      router.push(state.redirect)
    }
  }, [state, router])

  return (
    <form action={formAction}>
      <Input 
        label="Full Name"
        type="text" 
        name="fullName" 
        required 
        placeholder="Adaeze Okafor"
      />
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
        placeholder="Create a password"
      />
      
      {state.error && <p style={{ color: 'var(--color-error)', fontSize: 'var(--typography-body-small-font-size)', marginBottom: 'var(--space-md)' }}>{state.error}</p>}
      
      <Button type="submit" fullWidth disabled={isPending}>
        {isPending ? 'Creating account...' : 'Create Account'}
      </Button>
    </form>
  )
}
