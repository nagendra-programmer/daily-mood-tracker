import {Component} from 'react'
import {Link} from 'react-router-dom'
import Cookies from 'js-cookie'
import './index.css'

const STORAGE_KEY = 'daily_mood_tracker_months'

const readStoredMonths = initialMonthsList => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : initialMonthsList
  } catch (error) {
    return initialMonthsList
  }
}

class Home extends Component {
  constructor(props) {
    super(props)

    const {initialMonthsList} = props

    this.state = {
      activeMonthIndex: 0,
      activeEmojiName: 'Very Happy',
      selectedEmojiNames: ['Very Happy'],
      selectedDays: ['Sun'],
      monthsList: readStoredMonths(initialMonthsList),
    }
  }

  onClickPreviousMonth = () => {
    this.setState(prevState => ({
      activeMonthIndex:
        prevState.activeMonthIndex === 0 ? 11 : prevState.activeMonthIndex - 1,
    }))
  }

  onClickNextMonth = () => {
    this.setState(prevState => ({
      activeMonthIndex:
        prevState.activeMonthIndex === 11 ? 0 : prevState.activeMonthIndex + 1,
    }))
  }

  onSelectEmoji = emojiName => {
    this.setState({
      activeEmojiName: emojiName,
      selectedEmojiNames: [emojiName],
    })
  }

  onChangeEmojiFilter = ({target: {value}}) => {
    this.setState({
      selectedEmojiNames: value === '' ? [] : [value],
    })
  }

  onChangeDayFilter = ({target: {value}}) => {
    this.setState({
      selectedDays: value === '' ? [] : [value],
    })
  }

  onClickDate = dateItem => {
    const {activeEmojiName, activeMonthIndex, monthsList} = this.state
    const {emojisList} = this.props

    const activeEmoji = emojisList.find(
      emoji => emoji.emojiName === activeEmojiName,
    )

    const updatedMonths = monthsList.map((month, index) => {
      if (index !== activeMonthIndex) {
        return month
      }

      const updatedDates = month.dates.map(date => {
        if (date.id !== dateItem.id) {
          return date
        }

        if (date.emojiName === activeEmojiName) {
          return {
            ...date,
            emojiName: '',
            emojiUrl: '',
          }
        }

        return {
          ...date,
          emojiName: activeEmojiName,
          emojiUrl: activeEmoji ? activeEmoji.emojiUrl : '',
        }
      })

      return {
        ...month,
        dates: updatedDates,
      }
    })

    this.setState({monthsList: updatedMonths})

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMonths))
  }

  getDateDay = (date, monthNumber) => {
    const {daysList} = this.props
    const year = new Date().getFullYear()
    const dayIndex = new Date(year, monthNumber - 1, Number(date)).getDay()

    return daysList[dayIndex].day
  }

  render() {
    const {daysList, emojisList} = this.props

    const {
      activeMonthIndex,
      activeEmojiName,
      selectedEmojiNames,
      selectedDays,
      monthsList,
    } = this.state

    const activeMonth = monthsList[activeMonthIndex]
    const monthNumber = activeMonth.month
    const currentYear = new Date().getFullYear()

    const firstDayIndex = new Date(currentYear, monthNumber - 1, 1).getDay()

    const emptyDateCells = Array.from({length: firstDayIndex}, (_, index) => ({
      id: `empty-${currentYear}-${monthNumber}-${index}`,
    }))

    const visibleDates = activeMonth.dates.filter(date => {
      const day = this.getDateDay(date.date, monthNumber)

      const emojiMatches =
        selectedEmojiNames.length === 0 ||
        selectedEmojiNames.includes(date.emojiName)

      const dayMatches = selectedDays.length === 0 || selectedDays.includes(day)

      return date.emojiName !== '' && emojiMatches && dayMatches
    })

    const count = visibleDates.length

    return (
      <main className="tracker-page">
        <header className="tracker-header">
          <Link className="brand-link" to="/">
            <h1>Daily Mood Tracker</h1>
          </Link>

          <nav className="main-nav">
            <Link className="active-nav" to="/">
              Home
            </Link>

            <Link to="/reports">Reports</Link>

            <button
              type="button"
              className="logout-button"
              onClick={() => {
                Cookies.remove('jwt_token')
                window.location.replace('/login')
              }}
            >
              Logout
            </button>
          </nav>
        </header>

        <section className="tracker-content">
          <div className="month-heading">
            <button
              type="button"
              data-testid="previous-button"
              aria-label="Previous month"
              onClick={this.onClickPreviousMonth}
            >
              ‹
            </button>

            <div>
              <p className="eyebrow">YOUR MOOD CALENDAR</p>
              <h1>{activeMonth.monthName}</h1>
            </div>

            <button
              type="button"
              data-testid="next-button"
              aria-label="Next month"
              onClick={this.onClickNextMonth}
            >
              ›
            </button>
          </div>

          <section className="mood-picker">
            <div>
              <h3>How are you feeling today?</h3>
              <p>Select a mood, then choose a date on the calendar.</p>
            </div>

            <ul className="mood-options">
              {emojisList.map(emoji => (
                <li key={emoji.id}>
                  <button
                    type="button"
                    className={`mood-option ${
                      activeEmojiName === emoji.emojiName ? 'selected-mood' : ''
                    }`}
                    onClick={() => this.onSelectEmoji(emoji.emojiName)}
                    aria-pressed={activeEmojiName === emoji.emojiName}
                  >
                    <img src={emoji.emojiUrl} alt={emoji.emojiName} />
                    <p>{emoji.emojiName}</p>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="calendar-card">
            <div className="calendar-topline">
              <h3>{activeMonth.monthName} overview</h3>

              <p>
                {count} {count === 1 ? 'mood' : 'moods'} match your filters
              </p>
            </div>

            <div className="calendar-grid">
              <ul className="weekdays-list">
                {daysList.map(day => (
                  <li className="weekday-cell" key={day.id}>
                    <p>{day.day}</p>
                  </li>
                ))}
              </ul>

              <ul className="dates-list">
                {emptyDateCells.map(emptyCell => (
                  <li className="empty-date-cell" key={emptyCell.id} />
                ))}

                {activeMonth.dates.map(date => {
                  const day = this.getDateDay(date.date, monthNumber)

                  const isVisible =
                    (selectedDays.length === 0 || selectedDays.includes(day)) &&
                    (selectedEmojiNames.length === 0 ||
                      selectedEmojiNames.includes(date.emojiName) ||
                      date.emojiName === '')

                  return (
                    <li key={date.id}>
                      <button
                        type="button"
                        className={`date-cell ${
                          date.emojiName ? 'has-mood' : ''
                        } ${isVisible ? '' : 'filtered-date'}`}
                        onClick={() => this.onClickDate(date)}
                        aria-label={`${date.date} ${
                          date.emojiName || 'no mood'
                        }`}
                      >
                        {date.emojiName !== '' ? (
                          <img src={date.emojiUrl} alt={date.date} />
                        ) : (
                          <p className="date-number">{Number(date.date)}</p>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>

          <section className="filters-card">
            <div className="filter-group">
              <label htmlFor="emoji-filter">Filter by mood</label>

              <select
                id="emoji-filter"
                value={selectedEmojiNames[0] || ''}
                onChange={this.onChangeEmojiFilter}
              >
                <option value="">All Emojis</option>

                {emojisList.map(emoji => (
                  <option key={emoji.id} value={emoji.emojiName}>
                    {emoji.emojiName}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="day-filter">Filter by day</label>

              <select
                id="day-filter"
                value={selectedDays[0] || ''}
                onChange={this.onChangeDayFilter}
              >
                <option value="">All Days</option>

                {daysList.map(day => (
                  <option key={day.id} value={day.day}>
                    {day.day}
                  </option>
                ))}
              </select>
            </div>
          </section>
        </section>
      </main>
    )
  }
}

export default Home
