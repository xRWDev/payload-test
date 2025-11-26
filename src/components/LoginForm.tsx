'use client'

import { useActionState } from 'react'
import { authorizeUser, type AuthState } from '../../server/actions/authorizeUser'

type Props = {
  initialName?: string
}

const initialState: AuthState = { ok: false }

export function LoginForm({ initialName }: Props) {
  const [state, formAction, isPending] = useActionState(
    authorizeUser,
    initialName
      ? { ok: true, message: `Здравствуйте ${initialName}!` }
      : initialState
  )

  return (
    <form className="card" action={formAction}>
      <div className="card__header">
        <div>
          <p className="eyebrow">Авторизация</p>
          <h2>Войти как test / test</h2>
        </div>
        {isPending && <span className="pill">Отправка…</span>}
      </div>

      <label className="field">
        <span>Логин</span>
        <input
          name="login"
          type="text"
          defaultValue="test"
          placeholder="test"
          required
        />
      </label>

      <label className="field">
        <span>Пароль</span>
        <input
          name="password"
          type="password"
          defaultValue="test"
          placeholder="test"
          required
        />
      </label>

      <button type="submit" className="btn" disabled={isPending}>
        Войти
      </button>

      {state?.message && (
        <p className={state.ok ? 'note success' : 'note error'}>{state.message}</p>
      )}
    </form>
  )
}
