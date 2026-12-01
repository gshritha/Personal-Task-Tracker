import { useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'

function Register() {
  const navigate = useNavigate()
  const [firstname, setFirstname] = useState('')
  const [lastname, setLastname] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')

  const validate = () => {
    const e = {}
    if (!firstname.trim()) e.firstname = 'First name is required'
    if (!lastname.trim()) e.lastname = 'Last name is required'
    if (!email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) e.email = 'Enter a valid email address'
    if (!password) e.password = 'Password is required'
    else if (password.length < 8) e.password = 'Password must be at least 8 characters'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    try {
      await axios.post('http://localhost:8080/api/v1/auth/register', {
        firstname: firstname.trim(),
        lastname: lastname.trim(),
        email: email.trim(),
        password: password
      })

      navigate('/login', { state: { message: 'Registration successful! Please log in.' } })

    } catch (error) {
      console.error('Registration failed:', error)
      if (error.response) {
        setServerError(error.response.data?.message || 'Registration failed. Please try again.')
      } else {
        setServerError('Cannot reach the server. Is the backend running?')
      }
    }
  }

  return (
    <div className="auth-card">
      <h2>Register</h2>

      {serverError && <div className="error-msg">{serverError}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label>First Name</label>
          <input type="text" value={firstname} onChange={(e) => setFirstname(e.target.value)} />
          {errors.firstname && <span className="field-error">{errors.firstname}</span>}
        </div>
        <div className="form-group">
          <label>Last Name</label>
          <input type="text" value={lastname} onChange={(e) => setLastname(e.target.value)} />
          {errors.lastname && <span className="field-error">{errors.lastname}</span>}
        </div>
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
        <button type="submit" className="btn-primary">Register</button>
      </form>
      <p style={{ marginTop: '16px', fontSize: '13px', color: '#a8acbd', textAlign: 'center' }}>
        Already have an account? <Link to="/login" style={{ color: '#5b7fff' }}>Login</Link>
      </p>
    </div>
  )
}

export default Register