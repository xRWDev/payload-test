'use server'

import { cookies } from 'next/headers'
import { getPayloadClient } from '@/lib/payloadClient'

export type AuthState = {
  ok: boolean
  message?: string
  user?: {
    id: string
    email?: string
    displayName?: string
  }
}

export async function authorizeUser(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const rawLogin = (formData.get('login') as string | null)?.trim() || ''
  const password = (formData.get('password') as string | null)?.trim() || ''

  if (!rawLogin || !password) {
    return { ok: false, message: 'Введите логин и пароль' }
  }

  const email = rawLogin.includes('@') ? rawLogin : `${rawLogin}@test.local`

  try {
    const payload = await getPayloadClient()
    const result = await payload.login({
      collection: 'users',
      data: { email, password }
    })

    const cookieStore = await cookies()
    const maxAge = 60 * 60 * 24

    cookieStore.set({
      name: 'payload-token',
      value: result.token,
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge
    })

    cookieStore.set({
      name: 'user-id',
      value: String(result.user.id),
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge
    })

    cookieStore.set({
      name: 'user-name',
      value: result.user.displayName || rawLogin,
      httpOnly: false,
      sameSite: 'lax',
      path: '/',
      maxAge
    })

    return {
      ok: true,
      message: `Здравствуйте ${result.user.displayName || rawLogin}!`,
      user: {
        id: result.user.id as string,
        email: result.user.email as string,
        displayName: (result.user as any).displayName || rawLogin
      }
    }
  } catch (error: any) {
    return {
      ok: false,
      message: error?.message || 'Не удалось авторизоваться'
    }
  }
}
