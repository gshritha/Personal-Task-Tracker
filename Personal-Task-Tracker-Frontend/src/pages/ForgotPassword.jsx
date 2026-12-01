import { useState } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'

function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')

  const validate = () => {
    const e = {}
    if (!email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) e.email = 'Enter a valid email address'
    if (!newPassword) e.newPassword = 'New password is required'
    else if (newPassword.length < 8) e.newPassword = 'Password must be at least 8 characters'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    try {
      await axios.post('http://localhost:8080/api/v1/auth/reset-password', {
        email: email.trim(),
        newPassword: newPassword
      })

      navigate('/login', { state: { message: 'Password updated. Please log in with your new password.' } })

    } catch (error) {
      console.error('Password reset failed:', error)
      if (error.response) {
        setServerError(error.response.data?.message || 'Password reset failed. Please try again.')
      } else {
        setServerError('Cannot reach the server. Is the backend running?')
      }
    }
  }

  return (
    <div className="auth-card">
      <h2>Reset Password</h2>
      <p style={{ marginBottom: '20px', fontSize: '13px' }}>
        Enter your account email and a new password.
      </p>

      {serverError && <div className="error-msg">{serverError}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
        <div className="form-group">
          <label>New Password</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          {errors.newPassword && <span className="field-error">{errors.newPassword}</span>}
        </div>
        <button type="submit" className="btn-primary">Reset Password</button>
      </form>
      <p style={{ marginTop: '16px', fontSize: '13px', color: '#a8acbd', textAlign: 'center' }}>
        Remembered it? <Link to="/login" style={{ color: '#5b7fff' }}>Back to Login</Link>
      </p>
    </div>
  )
}

export default ForgotPassword