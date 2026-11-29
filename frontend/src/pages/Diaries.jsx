import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Diaries() {
  const [diaries, setDiaries] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [deleteError, setDeleteError] = useState('')
  const [deletingDiaryId, setDeletingDiaryId] = useState(null)
  const [logoutError, setLogoutError] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const navigate = useNavigate()

  useEffect(() => {
    async function fetchDiaries() {
      try {
        const response = await fetch('http://localhost:8080/api/diaries', {
          method: 'GET',
          credentials: 'include',
        })

        if (response.status === 401) {
          setError('ログインが必要です。ログインしてください。')
          return
        }

        if (!response.ok) {
          setError('日記の取得に失敗しました。')
          return
        }

        const data = await response.json()
        setDiaries(data)
      } catch {
        setError('サーバーに接続できませんでした。')
      } finally {
        setIsLoading(false)
      }
    }

    fetchDiaries()
  }, [])

  async function handleDelete(diary) {
    const confirmed = window.confirm(
      `${diary.recordDate}の日記を削除しますか？この操作は元に戻せません。`
    )

    if (!confirmed) {
      return
    }

    setDeleteError('')
    setDeletingDiaryId(diary.id)

    try {
      const response = await fetch(
        `http://localhost:8080/api/diaries/${diary.id}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      )

      if (response.status === 401) {
        setDeleteError('ログインが必要です。ログインしてください。')
        return
      }

      if (response.status === 403) {
        setDeleteError('この日記を削除する権限がありません。')
        return
      }

      if (response.status === 404) {
        setDeleteError(
          '削除対象の日記が見つかりませんでした。一覧を再読み込みしてください。'
        )
        return
      }

      if (!response.ok) {
        setDeleteError('日記の削除に失敗しました。')
        return
      }

      setDiaries((currentDiaries) =>
        currentDiaries.filter((currentDiary) => currentDiary.id !== diary.id)
      )
    } catch {
      setDeleteError('サーバーに接続できませんでした。')
    } finally {
      setDeletingDiaryId(null)
    }
  }

  async function handleLogout() {
    setLogoutError('')
    setIsLoggingOut(true)

    try {
      const response = await fetch(
        'http://localhost:8080/api/users/logout',
        {
          method: 'POST',
          credentials: 'include',
        }
      )

      if (!response.ok) {
        setLogoutError('ログアウトに失敗しました。')
        return
      }

      navigate('/login', { replace: true })
    } catch {
      setLogoutError('サーバーに接続できませんでした。')
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <main className="app-shell">
      <div className="app-container">
        <header className="diary-header">
          <p className="app-eyebrow">SELF OBSERVATION RECORD</p>
          <h1>日記一覧</h1>
          <p>これまでの記録を振り返りましょう。</p>
        </header>

        <div className="diary-actions">
          <Link to="/diaries/new">新しい日記を書く</Link>
          {!isLoading && !error && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? 'ログアウト中...' : 'ログアウト'}
            </button>
          )}
        </div>

        {logoutError && (
          <p className="diary-logout-error" role="alert">
            {logoutError}
          </p>
        )}

        {deleteError && (
          <p className="diary-delete-error" role="alert">
            {deleteError}
          </p>
        )}

        {isLoading ? (
          <p>日記を読み込んでいます...</p>
        ) : error ? (
          <div className="diary-message">
            <p>{error}</p>
            <Link to="/login">ログイン画面へ</Link>
          </div>
        ) : diaries.length === 0 ? (
          <div className="diary-message">
            <p>まだ日記がありません。</p>
            <p>最初の日記を記録してみましょう。</p>
          </div>
        ) : (
          <div className="diary-list">
            {diaries.map((diary) => (
              <article className="diary-card" key={diary.id}>
                <div className="diary-card-header">
                  <h2>{diary.recordDate}</h2>
                  <span
                    className={
                      diary.status === 1
                        ? 'diary-status completed'
                        : 'diary-status draft'
                    }
                  >
                    {diary.status === 1 ? '完成' : '下書き'}
                  </span>
                </div>

                <div className="diary-content">
                  <h3>今日の出来事</h3>
                  <p>{diary.event}</p>

                  {diary.status === 1 && (
                    <>
                      <h3>振り返り</h3>
                      <p>{diary.reflection}</p>
                    </>
                  )}
                </div>

                <div className="diary-card-actions">
                  <Link to={`/diaries/${diary.id}`}>詳細を見る</Link>
                  <Link to={`/diaries/${diary.id}/edit`}>編集</Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(diary)}
                    disabled={deletingDiaryId !== null}
                  >
                    {deletingDiaryId === diary.id ? '削除中...' : '削除'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        <footer className="diary-footer">
          <Link to="/">トップへ戻る</Link>
        </footer>
      </div>
    </main>
  )
}

export default Diaries