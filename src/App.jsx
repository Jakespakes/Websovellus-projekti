import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './components/home/Home'
import Navbar from './components/navbar/NavBar'
import SideBar from './components/sidebar/SideBar'
import Footer from './components/Footer/Footer'
import Login from "./components/login/Login"
import GroupCreation from './components/group/GroupCreation'
import GroupSite from './group/GroupSite'
import MobileFooter from './Mobilefooter/MobileFooter'
import 'bootstrap/dist/css/bootstrap.min.css';
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import { useAuth } from './components/Authprovider/Authprovider'
import Profilepage from './components/home/profilepage/Profilepage'
import GroupsPage from './pages/GroupsPage'
import SharedMovieListPage from './pages/SharedMovieListPage';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showLogin, setShowLogin] = useState(false);
  const [showGroupCreation, setShowGroupCreation] = useState(false);
  const [groupSuccessMessage, setGroupSuccessMessage] = useState('');
  const [groupsRefreshTrigger, setGroupsRefreshTrigger] = useState(0);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const [loginMode, setLoginMode] = useState('login');
  const [showProfile, setShowProfile] = useState(false);
  const [selectedSearchOption, setSelectedSearchOption] = useState("movies");

  const openLogin = (mode = 'login') => {
    setLoginMode(mode);
    setShowLogin(true);
  };

  const handleLogin = () => {
    setShowLogin(false);
  }

  const handleLogout = async () => {
    await logout();
  };


  return (
    <div className="outer-container">
      <Container fluid="xl" className="app-content d-flex flex-column min-vh-100">
          <Row>
            <Col>
              <Navbar
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                onLoginClick={() => openLogin('login')}
                user={user}
                onLogout={handleLogout}
                setShowProfile={setShowProfile}
                selectedSearchOption={selectedSearchOption}
                setSelectedSearchOption={setSelectedSearchOption}
              />
            </Col>
          </Row>

          <Row className="main-layout">

            <Col className="d-none d-lg-block">
              <SideBar
                onLoginClick={() => openLogin('login')}
                onRegisterClick={() => openLogin('register')}
                onCreateGroupClick={() => setShowGroupCreation(true)}
                user={user}
                onLogout={handleLogout}
                refreshTrigger={groupsRefreshTrigger}
                isOpen={mobileSidebarOpen}
                onClose={() => setMobileSidebarOpen(false)}
              />
            </Col>

            <main className="content">
              <Routes>
                {/* Homepage */}
                <Route
                  path="/"
                  element={
                    <Home
                      searchQuery={searchQuery}
                      user={user}
                      showProfile={showProfile}
                      selectedSearchOption={selectedSearchOption}
                    />
                  }
                />
                {/* Reusable route for groups */}
                <Route
                  path="/groups"
                  element={<GroupsPage />}
                />
                <Route
                  path="/groups/:groupId"
                  element={<GroupSite user={user} />}
                />
                {/* Route for shared movie list*/}
                <Route
                  path="/lists/share/:listId"
                  element={<SharedMovieListPage />}
                />
                <Route
                  path="/lists/:listId"
                  element={<SharedMovieListPage />}
                />
                {/* Route for profilepage */}
                <Route
                  path="/profile"
                  element={
                    user
                      ? <Profilepage user={user} />
                      : (
                      <div className="container py-5 mt-5">
                        <div className="card text-center shadow-sm">
                          <div className="card-body">
                            <h4 className="card-title">
                              Kirjautuminen vaaditaan
                            </h4>

                            <p className="card-text">
                              Kirjaudu sisään nähdäksesi profiilisi.
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  }
                />

              </Routes>
              {showLogin && (
                <Login
                  onClose={() => setShowLogin(false)}
                  onLogin={handleLogin}
                  initialMode={loginMode}
                />
              )}
            </main>
          </Row>

          <MobileFooter
            onMenuClick={() =>
              setMobileSidebarOpen(!mobileSidebarOpen)
            }
          />

          {groupSuccessMessage && (
            <div className="success-notification">
            {groupSuccessMessage}
            </div>
          )}

          {showGroupCreation && (
            <GroupCreation
              onClose={() => setShowGroupCreation(false)}
              onSuccess={(groupName) => {
                setShowGroupCreation(false);
                setGroupsRefreshTrigger(prev => prev + 1);
                setGroupSuccessMessage(
                  `Ryhmä "${groupName}" luotu onnistuneesti!`
                );

                setTimeout(() => {
                  setGroupSuccessMessage('');
                }, 5000);
              }}
            />
          )}
      </Container>
      <Footer />
    </div>
  )
}

export default App