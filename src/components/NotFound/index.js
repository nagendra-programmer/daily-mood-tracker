import {Link} from 'react-router-dom'
import './index.css'

const NotFound = () => (
  <main className="not-found-page">
    <div className="not-found-card">
      <h1>404</h1>
      <h2>Page Not Found</h2>
      <p>We can&apos;t seem to find the page you&apos;re looking for.</p>
      <Link to="/">Go to Home</Link>
    </div>
  </main>
)

export default NotFound
