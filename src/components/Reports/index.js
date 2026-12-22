import {Component} from 'react'
import {Link} from 'react-router-dom'
import Cookies from 'js-cookie'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import './index.css'

const STORAGE_KEY = 'daily_mood_tracker_months'

class Reports extends Component {
  getMonths = initialMonthsList => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)

      return saved ? JSON.parse(saved) : initialMonthsList
    } catch (error) {
      return initialMonthsList
    }
  }

  render() {
    const {emojisList, initialMonthsList} = this.props

    const months = this.getMonths(initialMonthsList)

    const totals = emojisList.map(emoji => ({
      ...emoji,
      count: months.reduce(
        (sum, month) =>
          sum +
          month.dates.filter(date => date.emojiName === emoji.emojiName).length,
        0,
      ),
    }))

    const chartData = months.map(month => {
      const item = {
        month: month.monthName.slice(0, 3),
      }

      emojisList.forEach(emoji => {
        item[emoji.emojiName] = month.dates.filter(
          date => date.emojiName === emoji.emojiName,
        ).length
      })

      return item
    })

    const chartColors = ['#ffbe38', '#f6a65b', '#8ca6bd', '#8b8ac7', '#df7181']

    return (
      <main className="reports-page">
        <header className="reports-header">
          <Link className="reports-brand" to="/">
            <h1>Daily Mood Tracker</h1>
          </Link>

          <nav>
            <Link to="/">Home</Link>

            <Link className="reports-active" to="/reports">
              Reports
            </Link>

            <button
              type="button"
              onClick={() => {
                Cookies.remove('jwt_token')
                window.location.replace('/login')
              }}
            >
              Logout
            </button>
          </nav>
        </header>

        <section className="reports-content">
          <div className="reports-title">
            <p>YOUR YEAR IN REVIEW</p>

            <h1>Overall Emojis Reports</h1>

            <span>See how your moods have changed throughout the year.</span>
          </div>

          <div className="mood-summary-grid">
            {totals.map(emoji => (
              <article className="summary-card" key={emoji.id}>
                <img src={emoji.emojiUrl} alt={emoji.emojiName} />

                <p>{emoji.emojiName}</p>

                <p>{emoji.count}</p>

                <span>{emoji.count === 1 ? 'day' : 'days'}</span>
              </article>
            ))}
          </div>

          <section className="chart-card">
            <div className="chart-heading">
              <h2>Monthly mood overview</h2>

              <p>Number of days recorded for each mood</p>
            </div>

            <div className="mood-chart">
              <ResponsiveContainer width="100%" height={310}>
                <BarChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 12,
                    left: -18,
                    bottom: 4,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#4e5d72" />

                  <XAxis
                    dataKey="month"
                    stroke="#cbd5e1"
                    tick={{fontSize: 12}}
                  />

                  <YAxis
                    allowDecimals={false}
                    stroke="#cbd5e1"
                    tick={{fontSize: 12}}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1c1a28',
                      border: '1px solid #4e5d72',
                      borderRadius: 8,
                      color: '#fff',
                    }}
                  />

                  {emojisList.map((emoji, index) => (
                    <Bar
                      key={emoji.id}
                      dataKey={emoji.emojiName}
                      stackId="moods"
                      fill={chartColors[index]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </section>
      </main>
    )
  }
}

export default Reports
