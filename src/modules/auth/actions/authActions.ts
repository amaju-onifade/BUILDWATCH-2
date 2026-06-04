'use server'

import { registerOwner } from '../lib/registerOwner'
import { loginOwner } from '../lib/loginOwner'
import { redeemInvite } from '../lib/redeemInvite'
import { clearSessionCookie } from '@/lib/auth'

export async function ownerRegisterAction(prevState: any, formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('fullName') as string

  if (!email || !password || !fullName) {
    return { error: 'All fields are required' }
  }

  const result = await registerOwner({ email, password, fullName })
  
  if (!result.ok) {
    return { error: result.error }
  }

  return { success: true, redirect: '/dashboard' }
}

export async function ownerLoginAction(prevState: any, formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email and password are required' }
  }

  const result = await loginOwner(email, password)
  
  if (!result.ok) {
    return { error: result.error }
  }

  // Redirect based on role
  const path = result.data.role === 'owner' ? '/dashboard' 
    : result.data.role === 'proxy' ? '/proxy' 
    : '/contractor'

  return { success: true, redirect: path }
}

export async function logoutAction() {
  await clearSessionCookie()
  return { success: true, redirect: '/login' }
}

export async function redeemInviteAction(prevState: any, formData: FormData) {
  const token = formData.get('token') as string
  const fullName = formData.get('fullName') as string
  const password = formData.get('password') as string
  const phone = formData.get('phone') as string

  if (!token || !fullName) {
      return { error: 'Full name is required' }
  }

  const result = await redeemInvite({ token, fullName, password: password || undefined, phone: phone || undefined })
  
  if (!result.ok) {
    return { error: result.error }
  }

  const path = result.data.role === 'owner' ? '/dashboard' 
    : result.data.role === 'proxy' ? '/proxy' 
    : '/contractor'

  return { success: true, redirect: path }
}
