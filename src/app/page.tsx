import { CreatePostForm } from '@/components/CreatePostForm'
import { LoginForm } from '@/components/LoginForm'
import { getPayloadClient } from '@/lib/payloadClient'
import { cookies } from 'next/headers'

export default async function HomePage() {
  const payload = await getPayloadClient()
  const [postsRes, categoriesRes] = await Promise.all([
    payload.find({
      collection: 'posts',
      depth: 2,
      sort: '-createdAt'
    }),
    payload.find({
      collection: 'categories',
      sort: 'title',
      limit: 100
    })
  ])

  const cookieStore = await cookies()
  const userName = cookieStore.get('user-name')?.value

  const posts = postsRes?.docs ?? []
  const categories = categoriesRes?.docs ?? []

  const categoryById = new Map(
    categories.map((cat: any) => [cat.id, cat.title || cat.slug])
  )

  return (
    <main>
      <header>
        <div>
          <p className="eyebrow">Payload + Next.js</p>
          <h1>Посты и категории</h1>
          <p className="note">
            Логин test / пароль test. После авторизации появится приветствие и
            можно создавать посты.
          </p>
        </div>
      </header>

      <div className="layout">
        <LoginForm initialName={userName} />
        <CreatePostForm categories={categories as any[]} />
      </div>

      <section className="card">
        <div className="card__header">
          <div>
            <p className="eyebrow">Список постов</p>
            <h2>{posts.length > 0 ? `Всего ${posts.length}` : 'Пока пусто'}</h2>
          </div>
        </div>

        <div className="posts">
          {posts.length === 0 && (
            <p className="note">Создайте пост выше, он появится тут.</p>
          )}
          {posts.map((post: any) => {
            const postCategories = Array.isArray(post.categories)
              ? post.categories
              : []

            const categoryNames = postCategories
              .map((cat: any) => {
                if (!cat) return null
                if (typeof cat === 'string') {
                  return categoryById.get(cat) || cat
                }

                return cat.title || cat.slug
              })
              .filter(Boolean) as string[]

            const ownerName =
              typeof post.owner === 'object' && post.owner !== null
                ? (post.owner as any).displayName || (post.owner as any).email
                : ''

            return (
              <article key={post.id} className="post">
                <h3>{post.title}</h3>
                <div className="meta">
                  {post.slug ? `/${post.slug}` : 'без slug'}{' '}
                  {ownerName ? `• Автор: ${ownerName}` : ''}
                </div>
                {post.content && <p>{post.content}</p>}
                <div className="chips">
                  {categoryNames.length > 0 ? (
                    categoryNames.map((name) => (
                      <span key={name} className="chip">
                        {name}
                      </span>
                    ))
                  ) : (
                    <span className="chip">Без категории</span>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </main>
  )
}
