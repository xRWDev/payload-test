'use client'

import { useActionState } from 'react'
import { createPost, type CreatePostState } from '../../server/actions/createPost'

type Category = {
  id: string
  title?: string
  slug?: string
}

type Props = {
  categories: Category[]
}

const initialState: CreatePostState = { ok: false }

export function CreatePostForm({ categories }: Props) {
  const [state, formAction, isPending] = useActionState(createPost, initialState)

  return (
    <form className="card" action={formAction}>
      <div className="card__header">
        <div>
          <p className="eyebrow">Новый пост</p>
          <h2>Создать через server action</h2>
        </div>
        {isPending && <span className="pill">Сохранение…</span>}
      </div>

      <label className="field">
        <span>Заголовок</span>
        <input
          name="title"
          type="text"
          placeholder="Например, Первый пост"
          required
        />
      </label>

      <label className="field">
        <span>Контент</span>
        <textarea
          name="content"
          placeholder="Текст или заметки..."
          rows={4}
        />
      </label>

      <div className="field">
        <span>Категории</span>
        <div className="choices">
          {categories.length === 0 && (
            <p className="note">Категорий пока нет — можно добавить ниже.</p>
          )}
          {categories.map((category) => (
            <label key={category.id} className="choice">
              <input type="checkbox" name="categories" value={category.id} />
              <span>{category.title || category.slug}</span>
            </label>
          ))}
        </div>
      </div>

      <label className="field">
        <span>Добавить новые категории</span>
        <input
          type="text"
          name="newCategories"
          placeholder="Через запятую: Новости, Обновления"
        />
      </label>

      <button type="submit" className="btn" disabled={isPending}>
        Создать пост
      </button>

      {state?.message && (
        <p className={state.ok ? 'note success' : 'note error'}>{state.message}</p>
      )}
    </form>
  )
}
