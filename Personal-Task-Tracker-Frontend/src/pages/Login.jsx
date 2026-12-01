import { useState } from 'react'
import axios from 'axios'
import { useNavigate, useLocation, Link } from 'react-router-dom'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const successMessage = location.state?.message
  const expired = new URLSearchParams(location.search).get('expired')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')

  const validate = () => {
    const e = {}
    if (!email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) e.email = 'Enter a valid email address'
    if (!password) e.password = 'Password is required'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    try {
      const response = await axios.post('http://localhost:8080/api/v1/auth/authenticate', {
        email: email.trim(),
        password: password
      })

      localStorage.setItem('token', response.data.token)
      localStorage.setItem('refreshToken', response.data.refreshToken)
      navigate('/tasks')

    } catch (error) {
      console.error('Login failed:', error)
      if (error.response) {
        setServerError(error.response.data?.message || 'Login failed. Please try again.')
      } else {
        setServerError('Cannot reach the server. Is the backend running?')
      }
    }
  }

  return (
    <div className="auth-card">
      <h2>Login</h2>
      {expired && <div className="error-msg">Your session expired. Please log in again.</div>}
      {successMessage && <div className="success-msg">{successMessage}</div>}
      {serverError && <div className="error-msg">{serverError}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>
        <button type="submit" className="btn-primary">Login</button>
        <p style={{ marginTop: '8px', fontSize: '13px', textAlign: 'center' }}>
          <Link to="/forgot-password" style={{ color: '#5b7fff' }}>Forgot password?</Link>
        </p>
      </form>
      <p style={{ marginTop: '16px', fontSize: '13px', color: '#a8acbd', textAlign: 'center' }}>
        New here? <Link to="/register" style={{ color: '#5b7fff' }}>Create an account</Link>
      </p>
    </div>
  )
}

export default Login