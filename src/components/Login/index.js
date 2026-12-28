import {Component} from 'react'
import Cookies from 'js-cookie'
import {Redirect} from 'react-router-dom'
import './index.css'

class Login extends Component {
  state = {
    username: '',
    password: '',
    showPassword: false,
    errorMsg: '',
    isLoading: false,
  }

  onChangeUsername = event => {
    this.setState({username: event.target.value})
  }

  onChangePassword = event => {
    this.setState({password: event.target.value})
  }

  onToggleShowPassword = () => {
    this.setState(prevState => ({
      showPassword: !prevState.showPassword,
    }))
  }

  onSubmitForm = async event => {
    event.preventDefault()

    const {username, password} = this.state

    this.setState({
      isLoading: true,
      errorMsg: '',
    })

    try {
      const response = await fetch('https://apis.ccbp.in/login', {
        method: 'POST',
        body: JSON.stringify({
          username,
          password,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        Cookies.set('jwt_token', data.jwt_token, {expires: 30})

        const {history} = this.props
        history.replace('/')
      } else {
        this.setState({
          errorMsg: data.error_msg,
          isLoading: false,
        })
      }
    } catch (error) {
      this.setState({
        errorMsg: 'Unable to login. Please try again.',
        isLoading: false,
      })
    }
  }

  render() {
    const {username, password, showPassword, errorMsg, isLoading} = this.state

    if (Cookies.get('jwt_token') !== undefined) {
      return <Redirect to="/" />
    }

    return (
      <main className="login-page">
        <div className="login-panel">
          <div className="login-brand">
            <img
              className="login-logo"
              src="https://assets.ccbp.in/frontend/react-js/monthly-emojis/monthly-emojis-very-happy.png"
              alt="Daily Mood Tracker"
            />
            <h1>Daily Mood Tracker</h1>
            <p>Track your mood. Understand yourself.</p>
          </div>

          <form className="login-form" onSubmit={this.onSubmitForm}>
            <label htmlFor="username">USERNAME</label>

            <input
              id="username"
              type="text"
              value={username}
              onChange={this.onChangeUsername}
              placeholder="Enter your username"
              autoComplete="username"
            />

            <label htmlFor="password">PASSWORD</label>

            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={this.onChangePassword}
              placeholder="Enter your password"
              autoComplete="current-password"
            />

            <label className="show-password" htmlFor="showPassword">
              <input
                id="showPassword"
                type="checkbox"
                checked={showPassword}
                onChange={this.onToggleShowPassword}
              />

              <span>Show Password</span>
            </label>

            <button type="submit" disabled={isLoading}>
              {isLoading ? 'Logging in...' : 'Login'}
            </button>

            {errorMsg !== '' && (
              <p className="login-error" role="alert">
                {errorMsg}
              </p>
            )}
          </form>
        </div>
      </main>
    )
  }
}

export default Login
