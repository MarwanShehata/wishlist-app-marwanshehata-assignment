import React, { useState, useEffect } from 'react'
import { X, Loader2, AlertCircle, Check } from 'lucide-react'

function WishlistApp() {
  const [wishes, setWishes] = useState([])
  const [newWishText, setNewWishText] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isAdding, setIsAdding] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [toast, setToast] = useState({ show: false, message: '', type: '' })
  const [error, setError] = useState(null)
  const [nextId, setNextId] = useState(1000) // Starting point for custom IDs

  const colors = {
    primary: '#4361ee',
    lightBg: '#f8f9fa',
    border: '#dee2e6',
    danger: '#ef476f',
    text: '#212529',
    lightText: '#6c757d',
    success: '#06d6a0',
  }

  // Fetch wishes on component mount
  useEffect(() => {
    fetchWishes()
  }, [])

  const fetchWishes = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(
        'https://jsonplaceholder.typicode.com/todos?_limit=10'
      )
      if (!response.ok) throw new Error('Failed to fetch wishes')

      const data = await response.json()
      const wishesData = data.map((item) => ({
        ...item,
        title: item.title,
      }))
      setWishes(wishesData)
    } catch (err) {
      setError('Failed to load wishes. Please try again later.')
      showToast('Failed to load wishes', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const addWish = async (e) => {
    e.preventDefault()

    if (newWishText.trim() === '') return
    if (isAdding) return

    setIsAdding(true)
    setError(null)

    try {
      const response = await fetch(
        'https://jsonplaceholder.typicode.com/todos',
        {
          method: 'POST',
          body: JSON.stringify({
            title: newWishText,
            completed: false,
            userId: 1,
          }),
          headers: {
            'Content-type': 'application/json; charset=UTF-8',
          },
        }
      )

      if (!response.ok) throw new Error('Failed to add wish')

      const newWish = await response.json()

      // Override the API-provided ID with our own unique ID
      const wishWithUniqueId = {
        ...newWish,
        id: nextId, // Use my custom ID generator
      }

      // Increment the next ID for future wishes
      setNextId(nextId + 1)

      setWishes([wishWithUniqueId, ...wishes])
      setNewWishText('')
      showToast('Wish added successfully!', 'success')
    } catch (err) {
      setError('Failed to add wish. Please try again.')
      showToast('Failed to add wish', 'error')
    } finally {
      setIsAdding(false)
    }
  }

  const confirmDelete = (id) => {
    setDeleteId(id)
    setShowDeleteDialog(true)
  }

  const deleteWish = async () => {
    if (isDeleting) return

    setShowDeleteDialog(false)
    setIsDeleting(true)
    setError(null)

    try {
      // For API-provided wishes (ID < 1000), make the API call
      if (deleteId < 1000) {
        const response = await fetch(
          `https://jsonplaceholder.typicode.com/todos/${deleteId}`,
          {
            method: 'DELETE',
          }
        )

        if (!response.ok) throw new Error('Failed to delete wish')
      }

      // Remove the wish from my state regardless of the source
      setWishes(wishes.filter((wish) => wish.id !== deleteId))
      showToast('Wish deleted successfully!', 'success')
    } catch (err) {
      setError('Failed to delete wish. Please try again.')
      showToast('Failed to delete wish', 'error')
    } finally {
      setIsDeleting(false)
      setDeleteId(null)
    }
  }

  const toggleCompleted = async (id, completed) => {
    try {
      // For API-provided wishes (ID < 1000), make the API call
      if (id < 1000) {
        const response = await fetch(
          `https://jsonplaceholder.typicode.com/todos/${id}`,
          {
            method: 'PATCH',
            body: JSON.stringify({
              completed: !completed,
            }),
            headers: {
              'Content-type': 'application/json; charset=UTF-8',
            },
          }
        )

        if (!response.ok) throw new Error('Failed to update wish')
      }

      // Update the state regardless of API call
      setWishes(
        wishes.map((wish) =>
          wish.id === id ? { ...wish, completed: !completed } : wish
        )
      )
      showToast(
        `Wish marked as ${!completed ? 'completed' : 'incomplete'}`,
        'success'
      )
    } catch (err) {
      showToast('Failed to update wish', 'error')
    }
  }

  const closeDeleteDialog = () => {
    setShowDeleteDialog(false)
    setDeleteId(null)
  }

  const showToast = (message, type) => {
    setToast({ show: true, message, type })
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000)
  }

  return (
    <main
      style={{
        maxWidth: '600px',
        margin: '40px auto',
        padding: '20px',
        fontFamily: 'Arial, sans-serif',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        borderRadius: '8px',
        backgroundColor: 'white',
        position: 'relative',
      }}
    >
      <header>
        <h1
          style={{
            color: colors.primary,
            marginBottom: '20px',
            textAlign: 'center',
          }}
        >
          My Wishlist
        </h1>
      </header>

      {error && (
        <div
          role="alert"
          style={{
            padding: '12px',
            marginBottom: '16px',
            borderRadius: '4px',
            backgroundColor: `${colors.danger}20`,
            border: `1px solid ${colors.danger}`,
            color: colors.danger,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <AlertCircle size={16} />
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            aria-label="Close error"
            style={{
              marginLeft: 'auto',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: colors.danger,
              padding: '4px',
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <section aria-label="Add new wish">
        <form
          onSubmit={addWish}
          style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '20px',
          }}
        >
          <label
            htmlFor="new-wish"
            className="sr-only"
            style={{
              position: 'absolute',
              width: '1px',
              height: '1px',
              padding: '0',
              margin: '-1px',
              overflow: 'hidden',
              clip: 'rect(0, 0, 0, 0)',
              whiteSpace: 'nowrap',
              borderWidth: '0',
            }}
          >
            Enter your wish
          </label>
          <input
            id="new-wish"
            type="text"
            value={newWishText}
            onChange={(e) => setNewWishText(e.target.value)}
            placeholder="Enter your wish"
            aria-label="Enter your wish"
            disabled={isAdding}
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: '4px',
              border: `1px solid ${colors.border}`,
              fontSize: '16px',
              outline: 'none',
            }}
            onFocus={(e) =>
              (e.target.style.boxShadow = `0 0 0 2px ${colors.primary}33`)
            }
            onBlur={(e) => (e.target.style.boxShadow = 'none')}
          />
          <button
            type="submit"
            aria-label="Add wish"
            disabled={isAdding}
            style={{
              backgroundColor: colors.primary,
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              padding: '0 20px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: isAdding ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              opacity: isAdding ? 0.7 : 1,
            }}
            onMouseOver={(e) =>
              !isAdding && (e.target.style.backgroundColor = '#3051d3')
            }
            onMouseOut={(e) =>
              !isAdding && (e.target.style.backgroundColor = colors.primary)
            }
          >
            {isAdding ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Adding...
              </>
            ) : (
              'Add'
            )}
          </button>
        </form>
      </section>

      <section
        aria-label="Wishlist items"
        style={{
          backgroundColor: colors.lightBg,
          padding: '15px',
          borderRadius: '6px',
          minHeight: '200px',
        }}
      >
        <h2
          style={{
            fontSize: '18px',
            marginTop: '0',
            marginBottom: '15px',
            color: colors.lightText,
          }}
        >
          Wishes ({wishes.length})
        </h2>

        {isLoading ? (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '200px',
            }}
          >
            <Loader2
              size={40}
              className="animate-spin"
              style={{ color: colors.primary }}
            />
          </div>
        ) : wishes.length === 0 ? (
          <p
            style={{
              textAlign: 'center',
              color: colors.lightText,
              fontSize: '16px',
              padding: '30px 0',
            }}
          >
            No wishes yet. Start adding some!
          </p>
        ) : (
          <ul
            style={{ listStyleType: 'none', padding: 0, margin: 0 }}
            aria-label="List of wishes"
          >
            {wishes.map((wish) => (
              <li
                key={wish.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 15px',
                  marginBottom: '8px',
                  backgroundColor: 'white',
                  borderRadius: '4px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  animation: 'fadeIn 0.3s ease-out',
                  opacity: isDeleting && deleteId === wish.id ? 0.5 : 1,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                  <input
                    type="checkbox"
                    checked={wish.completed}
                    onChange={() => toggleCompleted(wish.id, wish.completed)}
                    style={{ marginRight: '10px' }}
                  />
                  <span
                    style={{
                      fontSize: '16px',
                      color: colors.text,
                      wordBreak: 'break-word',
                      flex: 1,
                      paddingRight: '10px',
                      textDecoration: wish.completed ? 'line-through' : 'none',
                      opacity: wish.completed ? 0.7 : 1,
                    }}
                  >
                    {wish.title}
                  </span>
                </div>
                <button
                  onClick={() => confirmDelete(wish.id)}
                  aria-label={`Delete wish: ${wish.title}`}
                  disabled={isDeleting}
                  style={{
                    backgroundColor: 'transparent',
                    color: colors.danger,
                    border: `1px solid ${colors.danger}`,
                    borderRadius: '4px',
                    padding: '5px 10px',
                    fontSize: '14px',
                    cursor: isDeleting ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                  onMouseOver={(e) => {
                    if (!isDeleting) {
                      e.target.style.backgroundColor = colors.danger
                      e.target.style.color = 'white'
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!isDeleting) {
                      e.target.style.backgroundColor = 'transparent'
                      e.target.style.color = colors.danger
                    }
                  }}
                >
                  {isDeleting && deleteId === wish.id ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    'Delete'
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Custom Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              padding: '20px',
              width: '90%',
              maxWidth: '400px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            }}
          >
            <h3
              style={{
                margin: '0 0 10px 0',
                color: colors.text,
                fontSize: '18px',
              }}
            >
              Are you sure?
            </h3>
            <p
              style={{
                margin: '0 0 20px 0',
                color: colors.lightText,
                fontSize: '14px',
              }}
            >
              This action cannot be undone. This will permanently delete this
              wish item.
            </p>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
              }}
            >
              <button
                onClick={closeDeleteDialog}
                style={{
                  padding: '8px 16px',
                  borderRadius: '4px',
                  border: `1px solid ${colors.border}`,
                  backgroundColor: 'white',
                  color: colors.text,
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={deleteWish}
                style={{
                  padding: '8px 16px',
                  borderRadius: '4px',
                  border: 'none',
                  backgroundColor: colors.danger,
                  color: 'white',
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Toast Notification */}
      {toast.show && (
        <div
          role="alert"
          aria-live="assertive"
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            backgroundColor:
              toast.type === 'success' ? colors.success : colors.danger,
            color: 'white',
            padding: '12px 16px',
            borderRadius: '4px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            zIndex: 1000,
            animation: 'slideIn 0.3s ease-out',
          }}
        >
          {toast.type === 'success' ? (
            <Check className="h-5 w-5" />
          ) : (
            <AlertCircle className="h-5 w-5" />
          )}
          <span>{toast.message}</span>
          <button
            onClick={() => setToast({ ...toast, show: false })}
            aria-label="Close notification"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'white',
              marginLeft: '12px',
              cursor: 'pointer',
              padding: '2px',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
          
          .sr-only {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border-width: 0;
          }
          
          .animate-spin {
            animation: spin 1s linear infinite;
          }
          
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </main>
  )
}

export default WishlistApp
