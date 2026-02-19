import { useState, useEffect } from 'react'

// localStorage keys
const STORAGE_KEYS = {
  MEMBERS: 'skillsusa_members',
  CHAPTER_STATS: 'skillsusa_chapter_stats',
  CURRENT_USER: 'skillsusa_current_user',
  EVENTS: 'skillsusa_events',
  EVENT_SIGNUPS: 'skillsusa_event_signups',
}

// Initialize default chapter stats
const getDefaultStats = () => ({
  packagesDonated: 0,
  fundsRaised: 0,
})

// Initialize or get members from localStorage
const getMembers = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.MEMBERS)
  return stored ? JSON.parse(stored) : []
}

// Initialize or get chapter stats from localStorage
const getChapterStats = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.CHAPTER_STATS)
  return stored ? JSON.parse(stored) : getDefaultStats()
}

// Initialize or get events from localStorage
const getEvents = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.EVENTS)
  if (stored) return JSON.parse(stored)
  
  // Default events - Food Drive for March 20, 2026
  const defaultEvents = [
    {
      id: 'food-drive-2026',
      title: 'Food Drive',
      date: '2026-03-20',
      description: 'Join us for our annual community food drive. Help collect and organize donations for local families in need.',
      location: 'South Forsyth High School',
      image: '/fooddrive.jpg',
      maxVolunteers: 50,
      created: new Date().toISOString(),
    }
  ]
  localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(defaultEvents))
  return defaultEvents
}

// Initialize or get event signups from localStorage
const getEventSignups = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.EVENT_SIGNUPS)
  return stored ? JSON.parse(stored) : []
}

// Save events to localStorage
const saveEvents = (events) => {
  localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events))
}

// Save event signups to localStorage
const saveEventSignups = (signups) => {
  localStorage.setItem(STORAGE_KEYS.EVENT_SIGNUPS, JSON.stringify(signups))
}

// Save members to localStorage
const saveMembers = (members) => {
  localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members))
}

// Save chapter stats to localStorage
const saveChapterStats = (stats) => {
  localStorage.setItem(STORAGE_KEYS.CHAPTER_STATS, JSON.stringify(stats))
}

// Get current user from localStorage
const getCurrentUser = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
  return stored ? JSON.parse(stored) : null
}

// Save current user to localStorage
const saveCurrentUser = (user) => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user))
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
  }
}

function App() {
  const [currentView, setCurrentView] = useState('login')
  const [currentUser, setCurrentUser] = useState(getCurrentUser())
  const [members, setMembers] = useState(getMembers())
  const [chapterStats, setChapterStats] = useState(getChapterStats())
  const [events, setEvents] = useState(getEvents())
  const [eventSignups, setEventSignups] = useState(getEventSignups())
  const [isAdmin, setIsAdmin] = useState(false)
  
  const [loginName, setLoginName] = useState('')
  const [loginStudentId, setLoginStudentId] = useState('')
  
  const [activityForm, setActivityForm] = useState({
    eventName: '',
    date: '',
    hours: '',
    role: '',
  })
  
  const [adminPassword, setAdminPassword] = useState('')
  const [adminStats, setAdminStats] = useState({
    packagesDonated: chapterStats.packagesDonated,
    fundsRaised: chapterStats.fundsRaised,
  })

  useEffect(() => {
    const user = getCurrentUser()
    if (user) {
      setCurrentUser(user)
      setCurrentView('member')
    }
  }, [])

  useEffect(() => {
    saveMembers(members)
  }, [members])

  useEffect(() => {
    saveChapterStats(chapterStats)
  }, [chapterStats])

  useEffect(() => {
    saveEvents(events)
  }, [events])

  useEffect(() => {
    saveEventSignups(eventSignups)
  }, [eventSignups])

  useEffect(() => {
    saveEvents(events)
  }, [events])

  useEffect(() => {
    saveEventSignups(eventSignups)
  }, [eventSignups])

  const handleLogin = (e) => {
    e.preventDefault()
    if (!loginName.trim() || !loginStudentId.trim()) {
      alert('Please enter both name and student ID')
      return
    }

    let member = members.find((m) => m.studentId === loginStudentId.trim())

    if (!member) {
      member = {
        name: loginName.trim(),
        studentId: loginStudentId.trim(),
        activities: [],
      }
      setMembers([...members, member])
    } else {
      member.name = loginName.trim()
      setMembers([...members])
    }

    setCurrentUser(member)
    saveCurrentUser(member)
    setCurrentView('member')
    setLoginName('')
    setLoginStudentId('')
  }

  const handleLogout = () => {
    setCurrentUser(null)
    saveCurrentUser(null)
    setIsAdmin(false)
    setCurrentView('login')
  }

  // Submit activity and export to spreadsheet
  const submitActivityWithExport = async (activity) => {
    // Export to Google Sheets if webhook is configured
    const GOOGLE_SHEETS_WEBHOOK = import.meta.env.VITE_GOOGLE_SHEETS_WEBHOOK || ''
    if (GOOGLE_SHEETS_WEBHOOK && currentUser) {
      try {
        await fetch(GOOGLE_SHEETS_WEBHOOK, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            timestamp: new Date().toISOString(),
            activity: {
              name: currentUser.name,
              studentId: currentUser.studentId,
              eventName: activity.eventName,
              date: activity.date,
              hours: activity.hours,
              role: activity.role,
            },
          }),
        })
      } catch (error) {
        console.error('Failed to export to Google Sheets:', error)
      }
    }
  }

  const handleActivitySubmit = async (e) => {
    e.preventDefault()
    if (!activityForm.eventName.trim() || !activityForm.date || !activityForm.hours || !activityForm.role.trim()) {
      alert('Please fill in all fields')
      return
    }

    const hours = parseFloat(activityForm.hours)
    if (isNaN(hours) || hours <= 0) {
      alert('Please enter a valid number of hours')
      return
    }

    const newActivity = {
      id: Date.now(),
      eventName: activityForm.eventName.trim(),
      date: activityForm.date,
      hours: hours,
      role: activityForm.role.trim(),
    }

    const updatedMembers = members.map((m) => {
      if (m.studentId === currentUser.studentId) {
        return {
          ...m,
          activities: [...m.activities, newActivity],
        }
      }
      return m
    })

    setMembers(updatedMembers)
    setCurrentUser(updatedMembers.find((m) => m.studentId === currentUser.studentId))
    saveCurrentUser(updatedMembers.find((m) => m.studentId === currentUser.studentId))
    
    // Export to spreadsheet
    await submitActivityWithExport(newActivity)
    
    setActivityForm({
      eventName: '',
      date: '',
      hours: '',
      role: '',
    })
    
    alert('Activity logged successfully!')
  }

  const handleAdminLogin = (e) => {
    e.preventDefault()
    if (adminPassword === 'skillsusa2026') {
      setIsAdmin(true)
      setCurrentView('admin')
      setAdminPassword('')
      setAdminStats({
        packagesDonated: chapterStats.packagesDonated,
        fundsRaised: chapterStats.fundsRaised,
      })
    } else {
      alert('Incorrect password')
    }
  }

  const handleAdminStatsUpdate = (e) => {
    e.preventDefault()
    const packages = parseInt(adminStats.packagesDonated) || 0
    const funds = parseFloat(adminStats.fundsRaised) || 0

    if (packages < 0 || funds < 0) {
      alert('Values must be positive numbers')
      return
    }

    setChapterStats({
      packagesDonated: packages,
      fundsRaised: funds,
    })
    alert('Chapter stats updated successfully!')
  }

  const getMemberTotalHours = (member) => {
    return member.activities.reduce((sum, activity) => sum + activity.hours, 0)
  }

  const calculateChapterStats = () => {
    const totalHours = members.reduce((sum, member) => sum + getMemberTotalHours(member), 0)
    const uniqueVolunteers = members.filter((m) => m.activities.length > 0).length
    
    return {
      totalHours,
      uniqueVolunteers,
      packagesDonated: chapterStats.packagesDonated,
      fundsRaised: chapterStats.fundsRaised,
    }
  }

  const stats = calculateChapterStats()

  // Export to CSV
  const exportToCSV = () => {
    const allActivities = []
    members.forEach(member => {
      member.activities.forEach(activity => {
        allActivities.push({
          name: member.name,
          studentId: member.studentId,
          eventName: activity.eventName,
          date: activity.date,
          hours: activity.hours,
          role: activity.role,
        })
      })
    })

    if (allActivities.length === 0) {
      alert('No activities to export')
      return
    }

    const headers = ['Name', 'Student ID', 'Event Name', 'Date', 'Hours', 'Role']
    const csvContent = [
      headers.join(','),
      ...allActivities.map(activity => [
        `"${activity.name}"`,
        `"${activity.studentId}"`,
        `"${activity.eventName}"`,
        `"${activity.date}"`,
        activity.hours,
        `"${activity.role}"`
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `skillsusa-activities-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Export to Google Sheets (using webhook)
  const exportToGoogleSheets = async () => {
    const GOOGLE_SHEETS_WEBHOOK = import.meta.env.VITE_GOOGLE_SHEETS_WEBHOOK || ''
    
    if (!GOOGLE_SHEETS_WEBHOOK) {
      alert('Google Sheets webhook not configured. Please set VITE_GOOGLE_SHEETS_WEBHOOK in your environment variables.')
      return
    }

    const allActivities = []
    members.forEach(member => {
      member.activities.forEach(activity => {
        allActivities.push({
          name: member.name,
          studentId: member.studentId,
          eventName: activity.eventName,
          date: activity.date,
          hours: activity.hours,
          role: activity.role,
        })
      })
    })

    if (allActivities.length === 0) {
      alert('No activities to export')
      return
    }

    try {
      const response = await fetch(GOOGLE_SHEETS_WEBHOOK, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          timestamp: new Date().toISOString(),
          activities: allActivities,
        }),
      })

      if (response.ok) {
        alert('Data exported to Google Sheets successfully!')
      } else {
        alert('Failed to export to Google Sheets. Please check your webhook configuration.')
      }
    } catch (error) {
      alert('Error exporting to Google Sheets: ' + error.message)
    }
  }

  // Handle event signup
  const handleEventSignup = (eventId) => {
    if (!currentUser) {
      alert('Please login to sign up for events')
      setCurrentView('login')
      return
    }

    // Check if already signed up
    const existingSignup = eventSignups.find(
      s => s.eventId === eventId && s.studentId === currentUser.studentId
    )

    if (existingSignup) {
      alert('You are already signed up for this event')
      return
    }

    const event = events.find(e => e.id === eventId)
    if (!event) return

    // Check if event is full
    const currentSignups = eventSignups.filter(s => s.eventId === eventId).length
    if (currentSignups >= event.maxVolunteers) {
      alert('This event is full')
      return
    }

    const newSignup = {
      id: Date.now(),
      eventId: eventId,
      studentId: currentUser.studentId,
      name: currentUser.name,
      signupDate: new Date().toISOString(),
    }

    setEventSignups([...eventSignups, newSignup])
    alert(`Successfully signed up for ${event.title}!`)
  }

  // Handle event cancellation
  const handleEventCancel = (eventId) => {
    if (!currentUser) return

    const updatedSignups = eventSignups.filter(
      s => !(s.eventId === eventId && s.studentId === currentUser.studentId)
    )
    setEventSignups(updatedSignups)
    
    const event = events.find(e => e.id === eventId)
    alert(`Cancelled signup for ${event?.title}`)
  }

  // Check if user is signed up for an event
  const isSignedUp = (eventId) => {
    if (!currentUser) return false
    return eventSignups.some(
      s => s.eventId === eventId && s.studentId === currentUser.studentId
    )
  }

  // Get signup count for an event
  const getEventSignupCount = (eventId) => {
    return eventSignups.filter(s => s.eventId === eventId).length
  }

  // Login Page
  if (currentView === 'login') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <img src="/southforsythlogo.jpg" alt="South Forsyth High School" className="h-20 mx-auto mb-4 object-contain" />
            <img src="/skillusa.png" alt="SkillsUSA" className="h-12 mx-auto mb-4 object-contain" />
            <h1 className="text-2xl font-bold text-sf-blue mt-4">Community Service Tracker</h1>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4 mb-6">
            <input
              type="text"
              value={loginName}
              onChange={(e) => setLoginName(e.target.value)}
              className="w-full px-4 py-3 border border-sf-gray rounded focus:outline-none focus:ring-2 focus:ring-sf-blue"
              placeholder="Name"
              required
            />
            
            <input
              type="text"
              value={loginStudentId}
              onChange={(e) => setLoginStudentId(e.target.value)}
              className="w-full px-4 py-3 border border-sf-gray rounded focus:outline-none focus:ring-2 focus:ring-sf-blue"
              placeholder="Student ID"
              required
            />
            
            <button
              type="submit"
              className="w-full bg-sf-blue text-white py-3 rounded font-medium hover:bg-opacity-90 transition-colors"
            >
              Login
            </button>
          </form>
          
          <div className="space-y-3">
            <button
              onClick={() => setCurrentView('events')}
              className="w-full border-2 border-skillsusa-red text-skillsusa-red py-2 rounded font-medium hover:bg-skillsusa-red hover:text-white transition-colors"
            >
              View Events
            </button>
            <button
              onClick={() => setCurrentView('impact')}
              className="w-full border-2 border-sf-blue text-sf-blue py-2 rounded font-medium hover:bg-sf-blue hover:text-white transition-colors"
            >
              View Impact Board
            </button>
            
            <form onSubmit={handleAdminLogin} className="space-y-2">
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full px-4 py-2 border border-sf-gray rounded focus:outline-none focus:ring-2 focus:ring-sf-blue text-sm"
                placeholder="Admin password"
              />
              <button
                type="submit"
                className="w-full bg-sf-black text-white py-2 rounded text-sm font-medium hover:bg-opacity-80 transition-colors"
              >
                Admin Login
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  // Member Dashboard
  if (currentView === 'member' && currentUser) {
    const memberTotalHours = getMemberTotalHours(currentUser)
    
    return (
      <div className="min-h-screen bg-white">
        <header className="border-b border-sf-gray">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <img src="/southforsythlogo.jpg" alt="SFHS" className="h-10 object-contain" />
                <h1 className="text-xl font-bold text-sf-blue">Service Tracker</h1>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentView('events')}
                  className="px-4 py-2 text-sf-blue hover:bg-gray-50 rounded transition-colors"
                >
                  Events
                </button>
                <button
                  onClick={() => setCurrentView('impact')}
                  className="px-4 py-2 text-sf-blue hover:bg-gray-50 rounded transition-colors"
                >
                  Impact
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-sf-blue text-white rounded hover:bg-opacity-90 transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-sf-blue mb-1">{currentUser.name}</h2>
            <p className="text-sf-gray">ID: {currentUser.studentId}</p>
            <div className="mt-4 p-4 bg-sf-blue bg-opacity-5 rounded">
              <p className="text-sm text-sf-gray">Total Hours</p>
              <p className="text-3xl font-bold text-sf-blue">{memberTotalHours.toFixed(1)}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="border border-sf-gray rounded p-6">
              <h3 className="text-lg font-semibold text-sf-blue mb-4">Log Activity</h3>
              <form onSubmit={handleActivitySubmit} className="space-y-3">
                <input
                  type="text"
                  value={activityForm.eventName}
                  onChange={(e) => setActivityForm({ ...activityForm, eventName: e.target.value })}
                  className="w-full px-4 py-2 border border-sf-gray rounded focus:outline-none focus:ring-2 focus:ring-sf-blue"
                  placeholder="Event name"
                  required
                />
                
                <input
                  type="date"
                  value={activityForm.date}
                  onChange={(e) => setActivityForm({ ...activityForm, date: e.target.value })}
                  className="w-full px-4 py-2 border border-sf-gray rounded focus:outline-none focus:ring-2 focus:ring-sf-blue"
                  required
                />
                
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={activityForm.hours}
                    onChange={(e) => setActivityForm({ ...activityForm, hours: e.target.value })}
                    className="w-full px-4 py-2 border border-sf-gray rounded focus:outline-none focus:ring-2 focus:ring-sf-blue"
                    placeholder="Hours"
                    required
                  />
                  
                  <input
                    type="text"
                    value={activityForm.role}
                    onChange={(e) => setActivityForm({ ...activityForm, role: e.target.value })}
                    className="w-full px-4 py-2 border border-sf-gray rounded focus:outline-none focus:ring-2 focus:ring-sf-blue"
                    placeholder="Role"
                    required
                  />
                </div>
                
                <button
                  type="submit"
                  className="w-full bg-skillsusa-red text-white py-2 rounded font-medium hover:bg-opacity-90 transition-colors"
                >
                  Submit
                </button>
              </form>
            </div>

            <div className="border border-sf-gray rounded p-6">
              <h3 className="text-lg font-semibold text-sf-blue mb-4">History</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {currentUser.activities.length === 0 ? (
                  <p className="text-sf-gray text-sm">No activities yet.</p>
                ) : (
                  currentUser.activities
                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                    .map((activity) => (
                      <div key={activity.id} className="p-3 border border-sf-gray rounded">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-medium text-sf-black">{activity.eventName}</span>
                          <span className="text-sm font-semibold text-skillsusa-red">{activity.hours} hrs</span>
                        </div>
                        <p className="text-xs text-sf-gray">{new Date(activity.date).toLocaleDateString()} • {activity.role}</p>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Impact Board
  if (currentView === 'impact') {
    return (
      <div className="min-h-screen bg-white">
        <header className="border-b border-sf-gray">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <img src="/southforsythlogo.jpg" alt="SFHS" className="h-10 object-contain" />
                <h1 className="text-xl font-bold text-sf-blue">Impact Board</h1>
              </div>
              <div className="flex gap-2">
                {currentUser ? (
                  <>
                    <button
                      onClick={() => setCurrentView('events')}
                      className="px-4 py-2 text-sf-blue hover:bg-gray-50 rounded transition-colors"
                    >
                      Events
                    </button>
                    <button
                      onClick={() => setCurrentView('member')}
                      className="px-4 py-2 text-sf-blue hover:bg-gray-50 rounded transition-colors"
                    >
                      Profile
                    </button>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 bg-sf-blue text-white rounded hover:bg-opacity-90 transition-colors"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setCurrentView('events')}
                      className="px-4 py-2 text-sf-blue hover:bg-gray-50 rounded transition-colors"
                    >
                      Events
                    </button>
                    <button
                      onClick={() => setCurrentView('login')}
                      className="px-4 py-2 bg-sf-blue text-white rounded hover:bg-opacity-90 transition-colors"
                    >
                      Login
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="border border-sf-gray rounded p-6 text-center">
              <p className="text-sm text-sf-gray mb-2">Total Hours</p>
              <p className="text-3xl font-bold text-sf-blue">{stats.totalHours.toFixed(1)}</p>
            </div>

            <div className="border border-sf-gray rounded p-6 text-center">
              <p className="text-sm text-sf-gray mb-2">Packages</p>
              <p className="text-3xl font-bold text-skillsusa-red">{stats.packagesDonated}</p>
            </div>

            <div className="border border-sf-gray rounded p-6 text-center">
              <p className="text-sm text-sf-gray mb-2">Funds Raised</p>
              <p className="text-3xl font-bold text-sf-blue">${stats.fundsRaised.toFixed(2)}</p>
            </div>

            <div className="border border-sf-gray rounded p-6 text-center">
              <p className="text-sm text-sf-gray mb-2">Volunteers</p>
              <p className="text-3xl font-bold text-skillsusa-red">{stats.uniqueVolunteers}</p>
            </div>
          </div>

          <div className="border border-sf-gray rounded p-6">
            <h3 className="text-lg font-semibold text-sf-blue mb-4">Members</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {members.filter(m => m.activities.length > 0).length === 0 ? (
                <p className="text-sf-gray text-center py-4">No activities logged yet.</p>
              ) : (
                members
                  .filter(m => m.activities.length > 0)
                  .sort((a, b) => getMemberTotalHours(b) - getMemberTotalHours(a))
                  .map((member) => {
                    const totalHours = getMemberTotalHours(member)
                    return (
                      <div key={member.studentId} className="p-3 border border-sf-gray rounded">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium text-sf-black">{member.name}</p>
                            <p className="text-xs text-sf-gray">ID: {member.studentId}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-skillsusa-red">{totalHours.toFixed(1)} hrs</p>
                            <p className="text-xs text-sf-gray">{member.activities.length} activities</p>
                          </div>
                        </div>
                      </div>
                    )
                  })
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Events View
  if (currentView === 'events') {
    return (
      <div className="min-h-screen bg-white">
        <header className="border-b border-sf-gray">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <img src="/southforsythlogo.jpg" alt="SFHS" className="h-10 object-contain" />
                <h1 className="text-xl font-bold text-sf-blue">Upcoming Events</h1>
              </div>
              <div className="flex gap-2">
                {currentUser ? (
                  <>
                    <button
                      onClick={() => setCurrentView('member')}
                      className="px-4 py-2 text-sf-blue hover:bg-gray-50 rounded transition-colors"
                    >
                      Profile
                    </button>
                    <button
                      onClick={() => setCurrentView('impact')}
                      className="px-4 py-2 text-sf-blue hover:bg-gray-50 rounded transition-colors"
                    >
                      Impact
                    </button>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 bg-sf-blue text-white rounded hover:bg-opacity-90 transition-colors"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setCurrentView('impact')}
                      className="px-4 py-2 text-sf-blue hover:bg-gray-50 rounded transition-colors"
                    >
                      Impact
                    </button>
                    <button
                      onClick={() => setCurrentView('login')}
                      className="px-4 py-2 bg-sf-blue text-white rounded hover:bg-opacity-90 transition-colors"
                    >
                      Login
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="space-y-6">
            {events.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-sf-gray">No upcoming events.</p>
              </div>
            ) : (
              events.map((event) => {
                const signupCount = getEventSignupCount(event.id)
                const signedUp = isSignedUp(event.id)
                const isFull = signupCount >= event.maxVolunteers
                
                return (
                  <div key={event.id} className="border border-sf-gray rounded-lg overflow-hidden">
                    {event.image && (
                      <img 
                        src={event.image} 
                        alt={event.title}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h2 className="text-2xl font-bold text-sf-blue mb-1">{event.title}</h2>
                          <p className="text-sf-gray text-sm">
                            {new Date(event.date).toLocaleDateString('en-US', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          </p>
                          {event.location && (
                            <p className="text-sf-gray text-sm">📍 {event.location}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-sf-gray">Volunteers</p>
                          <p className="text-lg font-bold text-skillsusa-red">
                            {signupCount} / {event.maxVolunteers}
                          </p>
                        </div>
                      </div>
                      
                      {event.description && (
                        <p className="text-sf-black mb-4">{event.description}</p>
                      )}
                      
                      <div className="flex gap-2">
                        {currentUser ? (
                          signedUp ? (
                            <>
                              <button
                                onClick={() => handleEventCancel(event.id)}
                                className="px-4 py-2 bg-gray-200 text-sf-black rounded hover:bg-gray-300 transition-colors"
                              >
                                Cancel Signup
                              </button>
                              <span className="px-4 py-2 bg-skillsusa-red bg-opacity-10 text-skillsusa-red rounded">
                                ✓ Signed Up
                              </span>
                            </>
                          ) : (
                            <button
                              onClick={() => handleEventSignup(event.id)}
                              disabled={isFull}
                              className={`px-4 py-2 rounded transition-colors ${
                                isFull
                                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                  : 'bg-skillsusa-red text-white hover:bg-opacity-90'
                              }`}
                            >
                              {isFull ? 'Event Full' : 'Sign Up'}
                            </button>
                          )
                        ) : (
                          <button
                            onClick={() => setCurrentView('login')}
                            className="px-4 py-2 bg-skillsusa-red text-white rounded hover:bg-opacity-90 transition-colors"
                          >
                            Login to Sign Up
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    )
  }

  // Admin View
  if (currentView === 'admin' && isAdmin) {
    return (
      <div className="min-h-screen bg-white">
        <header className="border-b border-sf-gray bg-sf-black text-white">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <h1 className="text-xl font-bold">Admin</h1>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setIsAdmin(false)
                    setCurrentView('impact')
                  }}
                  className="px-4 py-2 bg-sf-blue rounded hover:bg-opacity-90 transition-colors"
                >
                  Impact Board
                </button>
                <button
                  onClick={() => {
                    setIsAdmin(false)
                    setCurrentView('login')
                  }}
                  className="px-4 py-2 bg-skillsusa-red rounded hover:bg-opacity-90 transition-colors"
                >
                  Exit
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="border border-sf-gray rounded p-6">
              <h3 className="text-lg font-semibold text-sf-blue mb-4">Update Stats</h3>
              <div className="mb-4 space-y-2">
                <button
                  onClick={exportToCSV}
                  className="w-full bg-sf-blue text-white py-2 rounded font-medium hover:bg-opacity-90 transition-colors text-sm"
                >
                  Export to CSV
                </button>
                <button
                  onClick={exportToGoogleSheets}
                  className="w-full bg-skillsusa-red text-white py-2 rounded font-medium hover:bg-opacity-90 transition-colors text-sm"
                >
                  Export to Google Sheets
                </button>
              </div>
              <form onSubmit={handleAdminStatsUpdate} className="space-y-3">
                <div>
                  <label className="block text-sm text-sf-gray mb-1">Packages Donated</label>
                  <input
                    type="number"
                    min="0"
                    value={adminStats.packagesDonated}
                    onChange={(e) => setAdminStats({ ...adminStats, packagesDonated: e.target.value })}
                    className="w-full px-4 py-2 border border-sf-gray rounded focus:outline-none focus:ring-2 focus:ring-sf-blue"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-sf-gray mb-1">Funds Raised ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={adminStats.fundsRaised}
                    onChange={(e) => setAdminStats({ ...adminStats, fundsRaised: e.target.value })}
                    className="w-full px-4 py-2 border border-sf-gray rounded focus:outline-none focus:ring-2 focus:ring-sf-blue"
                    required
                  />
                </div>
                
                <button
                  type="submit"
                  className="w-full bg-skillsusa-red text-white py-2 rounded font-medium hover:bg-opacity-90 transition-colors"
                >
                  Update
                </button>
              </form>
            </div>

            <div className="border border-sf-gray rounded p-6">
              <h3 className="text-lg font-semibold text-sf-blue mb-4">All Logs</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {members.length === 0 ? (
                  <p className="text-sf-gray text-center py-4">No members yet.</p>
                ) : (
                  members.map((member) => {
                    const totalHours = getMemberTotalHours(member)
                    return (
                      <div key={member.studentId} className="p-3 border border-sf-gray rounded">
                        <div className="mb-2">
                          <p className="font-medium text-sf-black">{member.name}</p>
                          <p className="text-xs text-sf-gray">ID: {member.studentId} • {totalHours.toFixed(1)} hrs</p>
                        </div>
                        {member.activities.length > 0 && (
                          <div className="space-y-1 mt-2">
                            {member.activities
                              .sort((a, b) => new Date(b.date) - new Date(a.date))
                              .map((activity) => (
                                <div key={activity.id} className="text-xs p-2 bg-gray-50 rounded border border-sf-gray">
                                  {activity.eventName} • {new Date(activity.date).toLocaleDateString()} • {activity.hours} hrs • {activity.role}
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}

export default App
