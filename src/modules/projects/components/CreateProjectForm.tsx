'use client'

import { useActionState, useEffect } from 'react'
import { createProjectAction } from '../actions/projectActions'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useRouter } from 'next/navigation'

type FormState = 
  | { error: string; success?: never; redirect?: never }
  | { success: boolean; redirect: string; error?: never }
  | { error: string; success: boolean; redirect: string } // Support for initial state if overlapping

const initialState: any = {
  error: '',
  success: false,
  redirect: ''
}

export function CreateProjectForm() {
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(createProjectAction, initialState)

  useEffect(() => {
    if (state.success && state.redirect) {
      router.push(state.redirect)
    }
  }, [state, router])

  return (
    <form action={formAction}>
      <Input 
        label="Project Name"
        name="name"
        placeholder="e.g. Mr. Adaeze's Residence"
        required
      />
      
      <Input 
        label="Location"
        name="location"
        placeholder="e.g. Lekki Phase 1, Lagos"
        required
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
        <Input 
          label="Build Type"
          name="buildType"
          placeholder="e.g. Duplex"
          required
        />
        <Input 
          label="Start Date"
          name="startDate"
          type="date"
          required
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-md)' }}>
        <Input 
          label="Total Budget"
          name="totalBudget"
          type="number"
          placeholder="0.00"
          required
        />
        <Input 
          label="Currency"
          name="currency"
          placeholder="NGN"
          defaultValue="NGN"
          required
        />
      </div>

      {state.error && (
        <p style={{ 
          color: 'var(--color-error)', 
          fontSize: 'var(--typography-body-small-font-size)', 
          marginBottom: 'var(--space-md)' 
        }}>{state.error}</p>
      )}

      <Button type="submit" fullWidth disabled={isPending}>
        {isPending ? 'Creating Project...' : 'Create Project'}
      </Button>
    </form>
  )
}
