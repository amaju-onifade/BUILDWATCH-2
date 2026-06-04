'use server'

import { createProject } from '../lib/createProject'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function createProjectAction(prevState: any, formData: FormData) {
  const session = await getSession()
  if (!session || session.role !== 'owner') {
    return { error: 'Unauthorized' }
  }

  const name = formData.get('name') as string
  const location = formData.get('location') as string
  const buildType = formData.get('buildType') as string
  const totalBudget = parseFloat(formData.get('totalBudget') as string)
  const currency = formData.get('currency') as string
  const startDateStr = formData.get('startDate') as string

  if (!name || !location || !buildType || isNaN(totalBudget) || !currency || !startDateStr) {
    return { error: 'All fields are required' }
  }

  const result = await createProject({
    ownerId: session.userId,
    name,
    location,
    buildType,
    totalBudget,
    currency,
    startDate: new Date(startDateStr),
  })

  if (!result.ok) {
    return { error: result.error }
  }

  revalidatePath('/dashboard')
  return { success: true, redirect: '/dashboard' }
}
