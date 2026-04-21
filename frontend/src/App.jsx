import {Routes,Route} from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage';
import ChatPage from './pages/ChatPage';

const App = () => {
  return (
      <div>
          <Routes>
              <Route path="/" element={<LoginPage />}></Route>
              <Route path="/signup" element={<SignupPage />}></Route>
              <Route path="/chat" element={<ChatPage />}></Route>
          </Routes>
      </div>
  );
}

export default App
