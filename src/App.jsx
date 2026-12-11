
import { useState, useEffect } from 'react'
import './App.css'
import { supabase } from './supabase'

const unions = ['장화신은고양이', '부츠신은고양이', '젤리신은고양이']

const emptyForm = {
  nickname: '',
  union: unions[0],
  synchro: '',
  level: '',
  power: '',
  joined: '',
  role: '일반 유니온원',
  memo: '',
}



function App() {
  const [session, setSession] = useState(null)
const [isAdmin, setIsAdmin] = useState(false)
const [authLoading, setAuthLoading] = useState(true)
const [email, setEmail] = useState('')
const [password, setPassword] = useState('')
const [loginError, setLoginError] = useState('')
  const [page, setPage] = useState('dashboard')
  const todayKey = new Date().toLocaleDateString('sv-SE')

const [fortuneDraw, setFortuneDraw] = useState(() => {
  try {
    const saved = localStorage.getItem(`catKingdomFortuneDraw-${todayKey}`)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
})
const [fortuneModule, setFortuneModule] = useState(() => {
  try {
    const saved = localStorage.getItem(`catKingdomFortuneModule-${todayKey}`)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
})
  const [members, setMembers] = useState(() => {
  try {
    const saved = localStorage.getItem('catKingdomMembers')
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
})
useEffect(() => {
  async function loadMembers() {
    const { data, error } = await supabase
      .from('members')
      .select('*')

    if (error) {
      console.error('유니온원 불러오기 실패:', error)
      return
    }

    setMembers(
      data.map(member => ({
        id: member.id,
        nickname: member.nickname,
        union: member.union_name,
        synchro: member.synchro,
        level: member.level,
        power: member.power,
        joined: member.joined,
        role: member.role,
        memo: member.memo,
      }))
    )
  }

  loadMembers()
}, [])
  const [events, setEvents] = useState([])
  const [unionNotices, setUnionNotices] = useState([])
const [form, setForm] = useState(emptyForm)
const [eventForm, setEventForm] = useState({
  title: '',
  date: '',
  end_date: '',
  category: '기타',
  content: '',
})
const [noticeForm, setNoticeForm] = useState({
  union: '전체',
  title: '',
  content: '',
})
const [noticeFilter, setNoticeFilter] = useState('전체')
const [editingNoticeId, setEditingNoticeId] = useState(null)
const [editingId, setEditingId] = useState(null)


function editMember(member) {
  setForm({
    nickname: member.nickname || '',
    union: member.union || unions[0],
    synchro: member.synchro || '',
    level: member.level || '',
    power: member.power || '',
    joined: member.joined || '',
    role: member.role || '일반 유니온원',
    memo: member.memo || '',
  })

  setEditingId(member.id)
}
function drawDailyFortune() {
  if (fortuneDraw) return

  const grades = [
    { grade: 'SSR', message: '오늘은 SSR급 행운이 찾아오는 날!' },
    { grade: 'SR', message: '작은 행운이 모여 큰 기쁨이 되는 날!' },
    { grade: 'R', message: '오늘은 무리하지 말고 평온하게!' },
    { grade: 'N', message: '오늘은 운보다 실력이 필요한 날!' },
  ]

  const random = Math.random()
  const result =
    random < 0.03 ? grades[0] :
    random < 0.20 ? grades[1] :
    random < 0.65 ? grades[2] :
    grades[3]

  localStorage.setItem(
    `catKingdomFortuneDraw-${todayKey}`,
    JSON.stringify(result)
  )

  setFortuneDraw(result)
}
function drawDailyModule() {
  if (fortuneModule) return

  const grades = [
    { grade: 'SSR', message: '오늘은 원하는 모듈이 찾아올 초대박 운!' },
    { grade: 'SR', message: '좋은 옵션이 기다리는 행운의 날!' },
    { grade: 'R', message: '무난하지만 쓸 만한 모듈을 얻는 날!' },
    { grade: 'N', message: '오늘은 강화보다 존버가 정답!' },
  ]

  const random = Math.random()
  const result =
    random < 0.03 ? grades[0] :
    random < 0.20 ? grades[1] :
    random < 0.65 ? grades[2] :
    grades[3]

  localStorage.setItem(
    `catKingdomFortuneModule-${todayKey}`,
    JSON.stringify(result)
  )

  setFortuneModule(result)
}
const [editingEventId, setEditingEventId] = useState(null)
const [eventFilter, setEventFilter] = useState('전체')
const [raidPublishDate, setRaidPublishDate] = useState(
  localStorage.getItem('raidPublishDate') || ''
)

useEffect(() => {
  async function loadRaidPublishDate() {
    const { data, error } = await supabase
      .from('raid_settings')
      .select('setting_value')
      .eq('setting_key', 'raid_publish_date')
      .single()

    if (error) {
      console.error('레이드 배포일 불러오기 실패:', error)
      return
    }

    setRaidPublishDate(data.setting_value || '')
  }

  loadRaidPublishDate()
}, [])

useEffect(() => {
  localStorage.setItem('catKingdomMembers', JSON.stringify(members))
}, [members])
useEffect(() => {
  async function loadNoticesAndEvents() {
    const { data: noticeData, error: noticeError } = await supabase
      .from('notices')
      .select('*')
      .order('created_at', { ascending: true })

    if (noticeError) {
      console.error('공지 불러오기 실패:', noticeError)
    } else {
      setUnionNotices(
        noticeData.map(notice => ({
          id: notice.id,
          union: notice.category,
          title: notice.title,
          content: notice.content,
          date: notice.created_at
            ? new Date(notice.created_at).toLocaleDateString('ko-KR')
            : '',
        }))
      )
    }

    const { data: eventData, error: eventError } = await supabase
      .from('events')
      .select('*')
      .order('created_at', { ascending: true })

    if (eventError) {
      console.error('이벤트 불러오기 실패:', eventError)
    } else {
      setEvents(
        eventData.map(event => ({
          id: event.id,
          title: event.title,
          content: event.content,
          category: event.category,
          date: event.date,
          end_date: event.end_date,
        }))
      )
    }
  }

  loadNoticesAndEvents()
}, [])

  const [searchText, setSearchText] = useState('')
  const [unionSearchText, setUnionSearchText] = useState('')
  const [unionSortType, setUnionSortType] = useState('synchro')
  const [selectedMemberId, setSelectedMemberId] = useState(null)
  useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    setSession(session)
    if (!session) setAuthLoading(false)
  })

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    setSession(session)
    if (!session) setAuthLoading(false)
  })

  return () => subscription.unsubscribe()
}, [])
useEffect(() => {
  if (!session) {
    setIsAdmin(false)
    setAuthLoading(false)
    return
  }

  let cancelled = false

  const checkAdmin = async () => {
    setAuthLoading(true)

    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id)
      .maybeSingle()

    if (cancelled) return

    setIsAdmin(
      !error && ['owner', 'admin'].includes(data?.role)
    )

    setAuthLoading(false)
  }

  checkAdmin()

  return () => {
    cancelled = true
  }
}, [session])
  const currentUnionMembers = members
  .filter(member =>
    member.union === unions[Number(page.replace('union', ''))] &&
    member.nickname.toLowerCase().includes(unionSearchText.toLowerCase())
  )
  .sort((a, b) => {
    if (unionSortType === 'nickname') {
      return a.nickname.localeCompare(b.nickname, 'ko')
    }
    return Number(b.synchro || 0) - Number(a.synchro || 0)
  })
const [filterUnion, setFilterUnion] = useState('전체')
const [sortType, setSortType] = useState('nickname')
const [welcomeImage, setWelcomeImage] = useState(
  () => localStorage.getItem('welcomeImage') ||
  'https://gkoowrvhuylxvrgruvyp.supabase.co/storage/v1/object/public/welcome-images/1796782705060-tlWV6GodG7HoXqeT9CFMKWI6S-pD54i8JbVWYA3RUUcbRyQUNypvinj1Y6JFZDr13jESlE2ImQs2F5FymQRAoBSTFMf6KiOYMP_8uLHh2uxm0xlGNSSBQRzWK_uLQa4bklhFDrgkZ_zSdI9FNEWpD8A11Oo89s32Dy0zWmMBqQSY5O8t9LQWKRLL8x5ns4m3.jpg'
)
const [welcomeImagePosition, setWelcomeImagePosition] = useState({
  x: 50,
  y: 50,
})
  const menu = [
  { id: 'dashboard', icon: '🏰', name: '왕국 대시보드' },
  { id: 'members', icon: '👑', name: '유니온원 관리' },
  { id: 'raid', icon: '⚔️', name: '유니온 레이드' },
  { id: 'events', icon: '🎀', name: '이벤트 관리' },
  { id: 'notices', icon: '📢', name: '공지사항 관리' },
]

  const currentMenu = menu.find(item => item.id === page)

  async function handleLogin(e) {
  e.preventDefault()
  setLoginError('')

  const loginEmail = /^\d+$/.test(email.trim())
  ? `${email.trim()}@catkingdom.local`
  : email.trim()

const { error } = await supabase.auth.signInWithPassword({
  email: loginEmail,
  password,
})

  if (error) {
    setLoginError('이메일 또는 비밀번호를 확인해 줘!')
  } else {
    setPassword('')
  }
}

async function handleLogout() {
  await supabase.auth.signOut()
}
  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }
  async function handleWelcomeImageChange(e) {
  const file = e.target.files[0]

  if (!file) return

  if (!file.type.startsWith('image/')) {
    alert('이미지 파일만 선택할 수 있어!')
    return
  }
const { data: adminCheck, error: adminError } =
  await supabase.rpc('is_admin')

console.log('운영진 권한 확인:', adminCheck)
console.log('권한 확인 오류:', adminError)
  const fileName = `${Date.now()}-${file.name}`

  const { data, error } = await supabase.storage
    .from('welcome-images')
    .upload(fileName, file)

  if (error) {
    console.error('이미지 업로드 실패:', error)
    alert('이미지 업로드에 실패했어!')
    return
  }

  const { data: urlData } = supabase.storage
    .from('welcome-images')
    .getPublicUrl(data.path)

  setWelcomeImage(urlData.publicUrl)
  localStorage.setItem('welcomeImage', urlData.publicUrl)

  alert('환영 이미지가 저장됐어! 🐱')
}

  async function addMember(e) {
  e.preventDefault()

  if (!form.nickname.trim()) {
    alert('인게임 닉네임을 입력해 줘!')
    return
  }

  const memberData = {
    nickname: form.nickname,
    union_name: form.union,
    synchro: form.synchro,
    level: form.level,
    power: form.power,
    joined: form.joined || null,
    role: form.role,
    memo: form.memo,
  }

  let result

  if (editingId) {
    result = await supabase
      .from('members')
      .update(memberData)
      .eq('id', editingId)
      .select()
      .single()
  } else {
    result = await supabase
      .from('members')
      .insert([memberData])
      .select()
      .single()
  }

  if (result.error) {
    console.error(result.error)
    alert('저장 실패! 오류를 확인해 줘.')
    return
  }

  const savedMember = {
    id: result.data.id,
    nickname: result.data.nickname,
    union: result.data.union_name,
    synchro: result.data.synchro,
    level: result.data.level,
    power: result.data.power,
    joined: result.data.joined,
    role: result.data.role,
    memo: result.data.memo,
  }

  if (editingId) {
    setMembers(prev =>
      prev.map(member =>
        member.id === editingId ? savedMember : member
      )
    )
    alert('유니온원 정보가 수정됐어!')
  } else {
    setMembers(prev => [...prev, savedMember])
    alert('유니온원이 등록됐어!')
  }
    setForm(emptyForm)
  setEditingId(null)
}
async function addUnionNotice(e) {
  e.preventDefault()

  if (!noticeForm.title.trim()) {
    alert('공지 제목을 입력해 줘!')
    return
  }

  if (!noticeForm.content.trim()) {
    alert('공지 내용을 입력해 줘!')
    return
  }

  let result

  const noticeData = {
    title: noticeForm.title,
    content: noticeForm.content,
    category: noticeForm.union,
  }

  if (editingNoticeId) {
    result = await supabase
      .from('notices')
      .update(noticeData)
      .eq('id', editingNoticeId)
      .select()
      .single()
  } else {
    result = await supabase
      .from('notices')
      .insert([noticeData])
      .select()
      .single()
  }

  if (result.error) {
    console.error('공지 저장 실패:', result.error)
    alert('공지 저장에 실패했어!')
    return
  }

  const savedNotice = {
    id: result.data.id,
    union: result.data.category,
    title: result.data.title,
    content: result.data.content,
    date: result.data.created_at
      ? new Date(result.data.created_at).toLocaleDateString('ko-KR')
      : new Date().toLocaleDateString('ko-KR'),
  }

  if (editingNoticeId) {
    setUnionNotices(prev =>
      prev.map(notice =>
        notice.id === editingNoticeId ? savedNotice : notice
      )
    )
    alert('공지사항이 수정됐어!')
  } else {
    setUnionNotices(prev => [...prev, savedNotice])
    alert('공지사항이 등록됐어!')
  }

  setNoticeForm({
    union: '전체',
    title: '',
    content: '',
  })

  setEditingNoticeId(null)
}
function getDDay(date) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const target = new Date(`${date}T00:00:00`)
  const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24))

  if (diff === 0) return 'D-DAY'
  if (diff > 0) return `D-${diff}`
  return `D+${Math.abs(diff)}`
}

async function addEvent(e) {
  e.preventDefault()

  if (!eventForm.title.trim()) {
    alert('이벤트 이름을 입력해 줘!')
    return
  }

  if (!eventForm.date) {
    alert('이벤트 시작일을 선택해 줘!')
    return
  }

  if (!eventForm.end_date) {
    alert('이벤트 마감일을 선택해 줘!')
    return
  }

  if (eventForm.end_date < eventForm.date) {
    alert('마감일은 시작일보다 빠를 수 없어!')
    return
  }

  const eventData = {
    title: eventForm.title,
    content: eventForm.content,
    category: eventForm.category,
    date: eventForm.date,
    end_date: eventForm.end_date,
  }

  let result

  if (editingEventId) {
    result = await supabase
      .from('events')
      .update(eventData)
      .eq('id', editingEventId)
      .select()
      .single()
  } else {
    result = await supabase
      .from('events')
      .insert([eventData])
      .select()
      .single()
  }

  if (result.error) {
    console.error('이벤트 저장 실패:', result.error)
    alert('이벤트 저장에 실패했어!')
    return
  }

  const savedEvent = {
    id: result.data.id,
    title: result.data.title,
    content: result.data.content,
    category: result.data.category,
    date: result.data.date,
    end_date: result.data.end_date,
  }

  if (editingEventId) {
    setEvents(prev =>
      prev.map(event =>
        event.id === editingEventId ? savedEvent : event
      )
    )
    alert('이벤트가 수정됐어!')
  } else {
    setEvents(prev => [...prev, savedEvent])
    alert('이벤트가 등록됐어!')
  }

  setEventForm({
    title: '',
    date: '',
    end_date: '',
    category: '기타',
    content: '',
  })

  setEditingEventId(null)
}

async function deleteMember(id) {
  if (!window.confirm('이 유니온원을 삭제할까?')) return

  const { error } = await supabase
    .from('members')
    .delete()
    .eq('id', id)

  if (error) {
    console.error(error)
    alert('삭제 실패! 오류를 확인해 줘.')
    return
  }

  setMembers(prev => prev.filter(member => member.id !== id))
  alert('유니온원이 삭제됐어!')
}

  async function deleteEvent(id) {
  if (!window.confirm('이 이벤트를 삭제할까?')) return

  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('이벤트 삭제 실패:', error)
    alert('이벤트 삭제에 실패했어!')
    return
  }

  setEvents(prev => prev.filter(event => event.id !== id))
  alert('이벤트가 삭제됐어!')
}
function editEvent(event) {
  setEventForm({
    title: event.title,
    date: event.date,
    end_date: event.end_date || '',
    category: event.category || '기타',
    content: event.content,
  })
  setEditingEventId(event.id)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
  const memberCount = union =>
    members.filter(member => member.union === union).length
if (authLoading) {
  return <div style={{ padding: '50px', textAlign: 'center' }}>
    로그인 상태를 확인하고 있어요...
  </div>
}

if (!session && page === 'login') {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: '#f7f1e8',
    }}>
      <form onSubmit={handleLogin} style={{
        width: '320px',
        padding: '35px',
        background: 'white',
        borderRadius: '20px',
        boxShadow: '0 5px 25px #0001',
      }}>
        <h2 style={{ textAlign: 'center' }}>🐈 고양이 왕국</h2>
        <p style={{ textAlign: 'center' }}>운영진 및 유니온원 로그인</p>

     <input
  type="text"
  placeholder="이메일 또는 숫자 아이디"
  value={email}
  onChange={e => setEmail(e.target.value)}
  required
  style={{ width: '100%', padding: '12px', marginBottom: '12px', boxSizing: 'border-box' }}
/>

        <input
          type="password"
          placeholder="비밀번호"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          style={{ width: '100%', padding: '12px', marginBottom: '12px', boxSizing: 'border-box' }}
        />

        {loginError && (
          <p style={{ color: 'red' }}>{loginError}</p>
        )}

        <button type="submit" style={{
          width: '100%',
          padding: '13px',
          background: '#b58a52',
          color: 'white',
          border: 'none',
          borderRadius: '10px',
          cursor: 'pointer',
        }}>
          로그인
        </button>
      </form>
    </div>
  )
}
  return (
    <div className="kingdom">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🐈</div>
          <div>
            <h2>고양이 왕국</h2>
            <span>THE KINGDOM OF CATS</span>
          </div>
        </div>

        <nav>
          <p className="nav-label">KINGDOM</p>

          {menu
  .filter(item =>
    isAdmin || !['members'].includes(item.id)
  )
  .map(item => (
    <button
      key={item.id}
      className={`nav-item ${page === item.id ? 'active' : ''}`}
      onClick={() => setPage(item.id)}
    >
      {item.icon} {item.name}
    </button>
  ))}

<p className="nav-label">UNIONS</p>

{unions.map((union, index) => (
  <button
    key={union}
    className={`nav-item ${page === `union${index}` ? 'active' : ''}`}
    onClick={() => setPage(`union${index}`)}
  >
    🐈 {union}
  </button>
))}
{!session && (
  <button
    className="nav-item"
    onClick={() => setPage('login')}
  >
    🔐 운영진 로그인
  </button>
)}

{session && (
  <button
    className="nav-item"
    onClick={handleLogout}
  >
    🚪 로그아웃
  </button>
)}
        </nav>

        <div className="sidebar-bottom">
          <div className="crown">👑</div>
          <strong>Welcome to</strong>
          <strong>Cat Kingdom!</strong>
          <span>우리만의 왕국에 오신 걸 환영해요.</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="top-caption">CAT KINGDOM / HOME</span>
            <h2>
              {currentMenu?.name ||
                unions[Number(page.replace('union', ''))]}
            </h2>
          </div>

         <div className="profile" onClick={() => setPage('fortune')} style={{ cursor: 'pointer' }}>
  <div className="profile-icon">🔮</div>
  <span>오늘의 운세</span>
</div>
        </header>

        {page === 'dashboard' && (
          <>
           <section
  className="welcome"
  style={{
    backgroundImage: welcomeImage
      ? `linear-gradient(to right, rgba(240,228,201,0.94), rgba(240,228,201,0.65) 45%, rgba(240,228,201,0.05)), url(${welcomeImage})`
      : undefined,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  }}
>
              <div className="welcome-text">
                <p className="today-date">
 {new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })}
</p>
                <span className="eyebrow">✦ WELCOME TO OUR KINGDOM ✦</span>
                <h1>고양이 왕국에<br />오신 걸 환영합니다!</h1>
                <p>세 개의 유니온이 함께 만들어가는 우리들의 왕국</p>
                <button
                  className="gold-button"
                  onClick={() => setPage('members')}
                >
                  유니온원 둘러보기 →
                </button>
              </div>
              <div className="welcome-cat">
  {welcomeImage ? (
    <img
  src={welcomeImage}
  alt="왕국 메인 이미지"
  style={{
  width: '100%',
  maxWidth: '100%',
  height: '240px',
  objectFit: 'cover',
  objectPosition: 'right center',
  display: 'block',
  margin: '0',
  borderRadius: '12px',
}}
/>
  ) : (
    <span>👑🐈</span>
  )}

  <label className="image-upload-button">
    이미지 변경
    <input
      type="file"
      accept="image/*"
      onChange={handleWelcomeImageChange}
      hidden
    />
  </label>
</div>
              <div className="welcome-decoration"></div>
            </section>

            <section className="section">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">OUR KINGDOM</span>
                  <h2>왕국 현황</h2>
                </div>
                <span className="subtle">전체 유니온 통합 현황</span>
              </div>

              <div className="stats">
                {['전체 유니온원', ...unions].map((name, index) => (
                  <div
  className="stat-card"
  key={name}
  onClick={() => {
    if (index === 0) {
      setPage('members')
    } else {
      setPage(`union${index - 1}`)
    }
  }}
  style={{ cursor: 'pointer' }}
>
                    <span>{['👑', '✨', '✨', '✨'][index]}</span>
                    <p>{name}</p>
                    <strong>
                      {index === 0 ? members.length : memberCount(name)}
                      <small> 명</small>
                    </strong>
                    <small className="stat-card-link">멤버 목록 보기 →</small>
                  </div>
                ))}
              </div>
            </section>
            <section className="section">
  <div className="section-heading">
    <div>
      <span className="eyebrow">KINGDOM SCHEDULE</span>
      <h2>🎀 왕국 일정 요약</h2>
    </div>
  </div>

  <div className="stats">
    
  </div>
</section>

            <section className="dashboard-grid">
              <div
  className="panel"
  onClick={() => setPage('notices')}
  style={{ cursor: 'pointer' }}
>
                <div className="panel-heading">
                  <h3>📢 왕국 공지사항</h3>
                  <span>NOTICE</span>
                </div>
                {unionNotices.length === 0 ? (
  <div className="empty-state">
    <span>📜</span>
    <p>등록된 공지사항이 없습니다.</p>
  </div>
) : (
  <div className="notice-list">
    {unionNotices
      .slice()
      .reverse()
      .map(notice => (
        <div className="notice-item" key={notice.id}>
          <strong>[{notice.union}]</strong>
          <span>{notice.title}</span>
          <small>{notice.date}</small>
        </div>
      ))}
  </div>
)}
              </div>

             <div


  className="panel"
  onClick={() => setPage('events')}
  style={{ cursor: 'pointer' }}
>
  <div className="panel-heading">
    <h3>🎀 이벤트</h3>
    <span>EVENT</span>
  </div>

  {events.length === 0 ? (
    <div className="empty-state">
      <span>🎀</span>
      <p>등록된 이벤트가 없습니다.</p>
    </div>
  ) : (
    <div className="notice-list">
      {(() => {
        const now = new Date()
        const today =
          now.getFullYear() + '-' +
          String(now.getMonth() + 1).padStart(2, '0') + '-' +
          String(now.getDate()).padStart(2, '0')

        const sortedEvents = [...events].sort((a, b) => {
          const aEnd = a.end_date || a.date
          const bEnd = b.end_date || b.date

          const aStatus =
            a.date <= today && aEnd >= today ? 0 :
            a.date > today ? 1 : 2

          const bStatus =
            b.date <= today && bEnd >= today ? 0 :
            b.date > today ? 1 : 2

          if (aStatus !== bStatus) return aStatus - bStatus

          if (aStatus === 0) return aEnd.localeCompare(bEnd)
          if (aStatus === 1) return a.date.localeCompare(b.date)

          return bEnd.localeCompare(aEnd)
        })

        return sortedEvents.map(event => {
          const endDate = event.end_date || event.date

          let status

          if (event.date <= today && endDate >= today) {
            status = '진행중'
          } else if (event.date > today) {
            const start = new Date(event.date + 'T00:00:00')
            const current = new Date(today + 'T00:00:00')
            const days = Math.round(
              (start - current) / (1000 * 60 * 60 * 24)
            )
            status = `D-${days}`
          } else {
            status = '종료'
          }

          return (
            <div className="notice-item" key={event.id}>
              <strong>{event.title}</strong>
              <span style={{ whiteSpace: 'pre-wrap' }}>{event.content}</span>
              <div className="event-date">
                <small>
                  🎀 {event.date} ~ {endDate}
                </small>
                <span className="dday-badge">{status}</span>
              </div>
            </div>
          )
        })
      })()}
    </div>
  )}
</div>

              <div className="panel full-panel">
                <div className="panel-heading">
                  <h3>⚔️ 최근 유니온 레이드 기록</h3>
                  <span>UNION RAID</span>
                </div>
               
<div className="raid-dashboard">
  <p>최근 배포된 유니온 레이드 기록을 확인하세요.</p>

  <div className="raid-dashboard-date">
  <label>📅 최근 레이드 배포일</label>

{isAdmin && (
  <input
    type="date"
    value={raidPublishDate}
    onChange={async (e) => {
      const newDate = e.target.value
      setRaidPublishDate(newDate)

      const { error } = await supabase
        .from('raid_settings')
        .update({
          setting_value: newDate,
          updated_at: new Date().toISOString()
        })
        .eq('setting_key', 'raid_publish_date')

      if (error) {
        console.error('레이드 배포일 저장 실패:', error)
        alert('날짜 저장에 실패했어!')
      }
    }}
  />
)}

  <p>
    최근 배포일: {raidPublishDate || '아직 등록되지 않음'}
  </p>
</div>

  <div className="raid-dashboard-links">
    <button
      type="button"
      onClick={() => window.open(
        'https://script.google.com/macros/s/AKfycbz0oGo0azTYjEk34_Gq5b_D7DtkYGuKzbs3yJsucWd8UgYLYTxXpboUGLPze0jIKC3w/exec',
        '_blank'
      )}
    >
      👑 장화 기록 확인
    </button>

    <button
      type="button"
      onClick={() => window.open(
        'https://script.google.com/macros/s/AKfycbyJttrsasAmDjmpebW9aZ9MxmWbRgQXsyzu2j6JPVnfyAHIdULrAFMffWeK4MhZH1EY/exec',
        '_blank'
      )}
    >
      🥾 부츠 기록 확인
    </button>

    <button
      type="button"
      onClick={() => window.open(
        'https://script.google.com/macros/s/AKfycbx1sVKbNDrsiCXXZR3oJ-LBM1fq4r3ZJn3Zlw9j82dvF5IPiIlxE7dg1REyk9MH6uVxbA/exec',
        '_blank'
      )}
    >
      🐾 젤리 기록 확인
    </button>
  </div>
</div>
              </div>
            </section>
          </>
        )}
           {page === 'fortune' && (
          <section className="page-content">
            <span className="eyebrow">KINGDOM FORTUNE</span>
            <h1>🔮 오늘의 운세</h1>
            <p>오늘 고양이 왕국에서 찾아온 행운을 확인해 보세요!</p>

            <div className="dashboard-grid">
              <div className="panel" style={{ textAlign: 'center' }}>
                <img
  src="/fortune-draw.png"
  alt="오늘의 뽑기"
  style={{
    width: '100%',
    height: '160px',
    objectFit: 'contain',
    marginBottom: '12px'
  }}
/>
                <h2>오늘의 뽑기</h2>
                <p>오늘 나에게 찾아올 행운은?</p>
                <button
                  className="gold-button"
                  onClick={() => setPage('fortune-draw')}
                >
                  행운 뽑기 →
                </button>
              </div>

              <div className="panel" style={{ textAlign: 'center' }}>
                <img
  src="/fortune-module.png"
  alt="오늘의 모듈"
  style={{
    width: '100%',
    height: '160px',
    objectFit: 'contain',
    marginBottom: '12px'
  }}
/>
                <h2>오늘의 모듈</h2>
                <p>오늘의 니케 모듈 운세는?</p>
                <button
                  className="gold-button"
                  onClick={() => setPage('fortune-module')}
                >
                  모듈 운세 보기 →
                </button>
              </div>
            </div>

            <button
              className="delete-button"
              onClick={() => setPage('dashboard')}
            >
              ← 대시보드로 돌아가기
            </button>
          </section>
        )}

{page === 'fortune-draw' && (
  <section className="page-content">
    <span className="eyebrow">DAILY LUCKY DRAW</span>
    <h1>🎁 오늘의 뽑기</h1>
    <p>고양이 왕국이 준비한 오늘의 행운을 뽑아보세요!</p>

    <div className="panel" style={{ textAlign: 'center', padding: '40px 20px' }}>
      <div style={{ fontSize: '64px' }}>
        {fortuneDraw ? '🎉' : '🎁'}
      </div>

      {fortuneDraw ? (
        <>
          <h2 style={{ fontSize: '36px', margin: '20px 0' }}>
            {fortuneDraw.grade}
          </h2>
          <h3>{fortuneDraw.message}</h3>
          <p>오늘의 운세는 이미 뽑았어요! 내일 다시 도전해 주세요 💕</p>
        </>
      ) : (
        <>
          <h2>오늘 나의 행운 등급은?</h2>
          <p>두근두근! 어떤 등급이 나올까요?</p>
          <button className="gold-button" onClick={drawDailyFortune}>
            ✨ 행운 뽑기!
          </button>
        </>
      )}
    </div>

    <button
      className="delete-button"
      onClick={() => setPage('fortune')}
    >
      ← 운세 메뉴로 돌아가기
    </button>
  </section>
)}
{page === 'fortune-module' && (
  <section className="page-content">
    <span className="eyebrow">DAILY MODULE FORTUNE</span>
    <h1>⚙️ 오늘의 모듈</h1>
    <p>오늘 나에게 찾아올 모듈 행운을 확인해 보세요!</p>

    <div className="panel" style={{ textAlign: 'center', padding: '40px 20px' }}>
      <div style={{ fontSize: '64px' }}>
        {fortuneModule ? '✨' : '⚙️'}
      </div>

      {fortuneModule ? (
        <>
          <h2 style={{ fontSize: '36px', margin: '20px 0' }}>
            {fortuneModule.grade}
          </h2>
          <h3>{fortuneModule.message}</h3>
          <p>오늘의 모듈 운세는 이미 확인했어요! 내일 다시 도전해 주세요 💕</p>
        </>
      ) : (
        <>
          <h2>오늘 나의 모듈 등급은?</h2>
          <p>두근두근! 어떤 등급이 나올까요?</p>
          <button className="gold-button" onClick={drawDailyModule}>
            ✨ 모듈 운세 확인!
          </button>
        </>
      )}
    </div>

    <button
      className="delete-button"
      onClick={() => setPage('fortune')}
    >
      ← 운세 메뉴로 돌아가기
    </button>
  </section>
)}
        {page === 'members' && (
          <section className="page-content">
            <span className="eyebrow">KINGDOM MEMBERS</span>
            <h1>👑 유니온원 관리</h1>
            <p>고양이 왕국의 모든 유니온원을 관리하는 공간입니다.</p>
{isAdmin && (
            <div className="panel member-form-panel">
             <h3>
  {editingId ? '✏️ 유니온원 정보 수정' : '➕ 신규 유니온원 등록'}
</h3>

              <form className="member-form" onSubmit={addMember}>
                <label>
                  인게임 닉네임 *
                  <input
                    name="nickname"
                    value={form.nickname}
                    onChange={handleChange}
                    placeholder="닉네임 입력"
                    required
                  />
                </label>

                <label>
                  소속 유니온
                  <select
                    name="union"
                    value={form.union}
                    onChange={handleChange}
                  >
                    {unions.map(union => (
                      <option key={union}>{union}</option>
                    ))}
                  </select>
                </label>

                <label>
                  싱크로 레벨
                  <input
                    name="synchro"
                    type="number"
                    min="0"
                    value={form.synchro}
                    onChange={handleChange}
                    placeholder="예: 720"
                  />
                </label>


              

                <label>
                  가입일
                  <input
                    name="joined"
                    type="date"
                    value={form.joined}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  직책
                  <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                  >
                    <option>일반 유니온원</option>
                    <option>부길드장</option>
                    <option>길드장</option>
                  </select>
                </label>

                <label className="memo-field">
                  운영진 개인 메모
                  <textarea
                    name="memo"
                    value={form.memo}
                    onChange={handleChange}
                    placeholder="운영진 참고용 메모"
                    rows="3"
                  />
                </label>

                <button className="gold-button" type="submit">
  {editingId ? '수정 완료하기' : '유니온원 등록하기'}
</button>
{editingId && (
  <button
    type="button"
    className="delete-button"
    onClick={() => {
      setForm(emptyForm)
      setEditingId(null)
    }}
  >
    수정 취소
  </button>
)}
              </form>
            </div>
              )}

            <div className="panel member-list-panel">
              <div className="panel-heading">
                <h3>📋 유니온원 목록</h3>
                <span>총 {members.length}명</span>
              </div>
              <div className="member-search">
  <input
    type="text"
    placeholder="🔍 닉네임 검색..."
    value={searchText}
    onChange={(e) => setSearchText(e.target.value)}
  />

  <select
    value={filterUnion}
    onChange={(e) => setFilterUnion(e.target.value)}
  >
    <option value="전체">전체 유니온</option>
    {unions.map(union => (
      <option key={union} value={union}>{union}</option>
    ))}
  </select>
  <select
  value={sortType}
  onChange={(e) => setSortType(e.target.value)}
>
  <option value="nickname">닉네임순</option>
  
  <option value="synchro">싱크로 레벨 높은 순</option>
  <option value="joinedOld">가입일 오래된 순</option>
<option value="joinedNew">최근 가입한 순</option>
 
</select>
</div>

              {members.length === 0 ? (
                <div className="empty-state">
                  <span>🐾</span>
                  <p>등록된 유니온원이 없습니다.</p>
                </div>
              ) : (
                <div className="member-list">
                  {members
  .filter(member =>
    member.nickname.toLowerCase().includes(searchText.toLowerCase())
  )
    .filter(member =>
    filterUnion === '전체' || member.union === filterUnion
  )
.sort((a, b) => {
  if (sortType === 'nickname') {
    return a.nickname.localeCompare(b.nickname, 'ko')
  }

  if (sortType === 'synchro') {
    return Number(b.synchro || 0) - Number(a.synchro || 0)
  }

  if (sortType === 'joinedOld') {
    return (a.joined || '9999-12-31').localeCompare(b.joined || '9999-12-31')
  }

  if (sortType === 'joinedNew') {
    return (b.joined || '0000-00-00').localeCompare(a.joined || '0000-00-00')
  }

  return 0
})
  .map(member => (
                    <div className="member-row" key={member.id}>
                      <div>
                        <strong
  onClick={() =>
    setSelectedMemberId(
      selectedMemberId === member.id ? null : member.id
    )
  }
  style={{ cursor: 'pointer' }}
>
  {member.nickname}
</strong>

{selectedMemberId === member.id && (
  <div className="member-detail">
    <p>🏰 소속 유니온: {member.union}</p>
    <p>👑 직책: {member.role}</p>
    <p>⚡ 싱크로 레벨: {member.synchro || '-'}</p>
    <p>📅 가입일: {member.joined || '-'}</p>
    <p>📝 운영진 메모: {member.memo || '등록된 메모 없음'}</p>
  </div>
)}
                      
                        <p>{member.union} · {member.role}</p>
                        <small>싱크로 {member.synchro || '-'}</small>
                       </div>
                      {isAdmin && (
  <>
    <button
      className="edit-button"
      onClick={() => editMember(member)}
    >
      수정
    </button>
    <button
      className="delete-button"
      onClick={() => deleteMember(member.id)}
    >
      삭제
    </button>
  </>
)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

       {page === 'raid' && (
 <section className="page-content raid-page">
    <span className="eyebrow">UNION RAID</span>
    <h1>⚔️ 유니온 레이드</h1>
    <p>원하는 유니온의 레이드 기록을 확인하세요.</p>

    <div className="panel">
      <h3>👑 장화신은고양이</h3>
      <button
        type="button"
        onClick={() => window.open(
          'https://script.google.com/macros/s/AKfycbz0oGo0azTYjEk34_Gq5b_D7DtkYGuKzbs3yJsucWd8UgYLYTxXpboUGLPze0jIKC3w/exec',
          '_blank'
        )}
      >
        장화 레이드 기록 열기
      </button>
    </div>

    <div className="panel">
      <h3>🥾 부츠신은고양이</h3>
      <button
        type="button"
        onClick={() => window.open(
          'https://script.google.com/macros/s/AKfycbyJttrsasAmDjmpebW9aZ9MxmWbRgQXsyzu2j6JPVnfyAHIdULrAFMffWeK4MhZH1EY/exec',
          '_blank'
        )}
      >
        부츠 레이드 기록 열기
      </button>
    </div>

    <div className="panel">
      <h3>🐾 젤리신은고양이</h3>
      <button
        type="button"
        onClick={() => window.open(
          'https://script.google.com/macros/s/AKfycbx1sVKbNDrsiCXXZR3oJ-LBM1fq4r3ZJn3Zlw9j82dvF5IPiIlxE7dg1REyk9MH6uVxbA/exec',
          '_blank'
        )}
      >
        젤리 레이드 기록 열기
      </button>
    </div>
  </section>
)}

       {page === 'events' && (
  <section className="page-content">
    <span className="eyebrow">KINGDOM EVENTS</span>
    <h1>🎀 이벤트 관리</h1>
    <p>왕국의 일정과 이벤트를 관리하는 공간입니다.</p>

    {isAdmin && (
    <div className="panel">
      <h3>🐾 새 이벤트 등록</h3>

     <form onSubmit={addEvent}>
  <input
    type="text"
    placeholder="이벤트 이름"
    value={eventForm.title}
    onChange={(e) =>
      setEventForm(prev => ({ ...prev, title: e.target.value }))
    }
  />

  <div>
  <label>이벤트 시작일</label>
  <input
    type="date"
    value={eventForm.date}
    onChange={(e) =>
      setEventForm(prev => ({ ...prev, date: e.target.value }))
    }
  />

  <label>이벤트 마감일</label>
  <input
    type="date"
    value={eventForm.end_date}
    onChange={(e) =>
      setEventForm(prev => ({ ...prev, end_date: e.target.value }))
    }
  />
</div>
  <select
  value={eventForm.category}
  onChange={(e) =>
    setEventForm(prev => ({
      ...prev,
      category: e.target.value
    }))
  }
>
  <option value="유니온 레이드">⚔️ 유니온 레이드</option>
  <option value="솔로 레이드">🏆 솔로 레이드</option>
  <option value="협동작전">🤝 협동작전</option>
  <option value="왕국 이벤트">🎉 왕국 이벤트</option>
  <option value="기타">📢 기타</option>
</select>

  <textarea
    placeholder="이벤트 내용 및 공지사항"
    rows="4"
    value={eventForm.content}
    onChange={(e) =>
      setEventForm(prev => ({ ...prev, content: e.target.value }))
    }
  />

   <button type="submit">
  {editingEventId ? '수정 완료' : '이벤트 등록'}
</button>
{editingEventId && (
  <button
    type="button"
    className="delete-button"
    onClick={() => {
      setEventForm({
  title: '',
  date: '',
  category: '기타',
  content: '',
})
      setEditingEventId(null)
    }}
  >
    수정 취소
  </button>
)}
</form>
</div>
)}

    <div className="panel">
      <h3>이벤트 목록</h3>
      <select
  value={eventFilter}
  onChange={(e) => setEventFilter(e.target.value)}
>
  <option value="전체">전체 이벤트</option>
  <option value="유니온 레이드">⚔️ 유니온 레이드</option>
  <option value="솔로 레이드">🏆 솔로 레이드</option>
  <option value="협동작전">🤝 협동작전</option>
  <option value="왕국 이벤트">🎉 왕국 이벤트</option>
  <option value="기타">📢 기타</option>
</select>

      {events.filter(event =>
  event.date >= new Date().toISOString().slice(0, 10)
).length === 0 ? (
  <p>아직 등록된 이벤트가 없습니다.</p>
) : (
  <div className="member-list">
        {[...events]
      .filter(event =>
        eventFilter === '전체' ||
        (event.category || '기타') === eventFilter
      )
      .sort((a, b) => a.date.localeCompare(b.date))
  .map(event => (
      <div className="member-row" key={event.id}>
        <div>
          <strong>{event.title}</strong>
          <p>🎀 {event.date} ~ {event.end_date || event.date}</p>
          <p className={`event-category ${
  event.category === '유니온 레이드' ? 'category-union' :
  event.category === '솔로 레이드' ? 'category-solo' :
  event.category === '협동작전' ? 'category-coop' :
  event.category === '왕국 이벤트' ? 'category-kingdom' :
  'category-other'
}`}>
  📂 {event.category || '기타'}
</p>
<strong className="event-dday">
  {getDDay(event.date)}
</strong>
          <p>{event.content}</p>
        </div>
 {isAdmin && (
            <>
        <button
          className="edit-button"
          onClick={() => editEvent(event)}
        >
          수정
        </button>

        <button
          className="delete-button"
          onClick={() => deleteEvent(event.id)}
        >
          삭제
        </button>
            </>
        )}
      </div>
    ))}
  </div>
)}
    </div>

  
  </section>
)}
{page === 'notices' && (
  <section className="page-content">
    <span className="eyebrow">KINGDOM NOTICE</span>
    <h1>📢 공지사항 관리</h1>
    <p>고양이 왕국의 모든 공지사항을 관리하는 공간입니다.</p>

    <div className="panel">
      <h3>📜 새 공지 작성</h3>
{isAdmin && (
      <form onSubmit={addUnionNotice}>
        <select
          value={noticeForm.union}
          onChange={(e) =>
            setNoticeForm(prev => ({
              ...prev,
              union: e.target.value
            }))
          }
        >
          <option value="전체">전체 공지</option>
          <option value="장화">장화 공지</option>
          <option value="부츠">부츠 공지</option>
          <option value="젤리">젤리 공지</option>
        </select>

        <input
          type="text"
          placeholder="공지 제목"
          value={noticeForm.title}
          onChange={(e) =>
            setNoticeForm(prev => ({
              ...prev,
              title: e.target.value
            }))
          }
        />

        <textarea
          placeholder="공지 내용을 입력해 주세요."
          rows="5"
          value={noticeForm.content}
          onChange={(e) =>
            setNoticeForm(prev => ({
              ...prev,
              content: e.target.value
            }))
          }
        />

       <button type="submit">
  {editingNoticeId ? '수정 완료' : '공지 등록'}
</button>
{editingNoticeId && (
  <button
    type="button"
    onClick={() => {
      setNoticeForm({
        union: '전체',
        title: '',
        content: '',
      })
      setEditingNoticeId(null)
    }}
  >
    수정 취소
  </button>
)}
      </form>
      )}
    </div>
    

    <div className="panel">
      <h3>📢 등록된 공지사항</h3>
      <select
  value={noticeFilter}
  onChange={(e) => setNoticeFilter(e.target.value)}
>
  <option value="전체">전체 공지</option>
  <option value="장화">장화 공지</option>
  <option value="부츠">부츠 공지</option>
  <option value="젤리">젤리 공지</option>
</select>

      {unionNotices.length === 0 ? (
        <p>등록된 공지사항이 없습니다.</p>
      ) : (
        <div className="member-list">
         {[...unionNotices]
  .filter(notice =>
    noticeFilter === '전체' || notice.union === noticeFilter
  )
  .reverse()
  .map(notice => (
            <div className="member-row" key={notice.id}>
              <div>
                <strong>[{notice.union}] {notice.title}</strong>
                <p>🎀 {notice.date}</p>
                <p style={{ whiteSpace: 'pre-wrap' }}>{notice.content}</p>
              </div>
{isAdmin && (
  <>
<button
  type="button"
  className="edit-button"
  onClick={() => {
    setNoticeForm({
      union: notice.union,
      title: notice.title,
      content: notice.content,
    })
    setEditingNoticeId(notice.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }}
>
  수정
</button>
              <button
                type="button"
                className="delete-button"
                onClick={async () => {
  if (!window.confirm('이 공지를 삭제할까?')) return

  const { error } = await supabase
    .from('notices')
    .delete()
    .eq('id', notice.id)

  if (error) {
    console.error('공지 삭제 실패:', error)
    alert('공지 삭제에 실패했어!')
    return
  }

  setUnionNotices(prev =>
    prev.filter(item => item.id !== notice.id)
  )

  alert('공지가 삭제됐어!')
}}
              >
                삭제
              </button>
              </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  </section>
)}
        {page.startsWith('union') && (
          <section className="page-content">
            <span className="eyebrow">UNION MANAGEMENT</span>
            <h1>🐈 {unions[Number(page.replace('union', ''))]}</h1>
            <p>해당 유니온의 멤버와 정보를 관리하는 공간입니다.</p>
            <div className="panel">
              <h3>유니온 현황</h3>
              <input
  type="text"
  placeholder="유니온원 닉네임 검색"
  value={unionSearchText}
  onChange={(e) => setUnionSearchText(e.target.value)}
/>
<select
  value={unionSortType}
  onChange={(e) => setUnionSortType(e.target.value)}
>
  <option value="nickname">닉네임순</option>
  <option value="synchro">싱크로 높은 순</option>
</select>
              <div className="union-table-wrapper">
  <table className="union-table">
    <thead>
      <tr>
        <th>닉네임</th>
        <th>싱크로 레벨</th>
      </tr>
    </thead>
    <tbody>
  {currentUnionMembers.length === 0 ? (
    <tr>
      <td colSpan={2} style={{ textAlign: 'center', padding: '25px' }}>
        🔍 검색 결과가 없습니다.
      </td>
    </tr>
  ) : (
    currentUnionMembers.map(member => (
     <tr
  key={member.id}
  onClick={() =>
    setSelectedMemberId(
      selectedMemberId === member.id ? null : member.id
    )
  }
  style={{ cursor: 'pointer' }}
>
  <td>
    <strong>{member.nickname}</strong>

    {selectedMemberId === member.id && (
      <div className="member-detail">
        <p>📅 가입일: {member.joined || '-'}</p>
        <p>👑 직책: {member.role || '-'}</p>
      </div>
    )}
  </td>
  <td>{member.synchro || '-'}</td>
</tr>
    ))
  )}
</tbody>
  </table>
</div>
            </div>
          </section>
        )}

        <footer>
          <span>🐾 THE KINGDOM OF CATS</span>
          <span>우리들의 작은 왕국</span>
        </footer>
      </main>
    </div>
  )
}

export default App