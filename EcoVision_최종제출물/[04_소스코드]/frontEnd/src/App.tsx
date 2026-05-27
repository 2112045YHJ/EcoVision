import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import BoardList from './pages/board/BoardList';
import BoardWrite from './pages/board/BoardWrite';
import BoardDetail from './pages/board/BoardDetail';
import Mypage from './pages/Mypage';

function App() {
  const { setAuth } = useAuthStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // 3. 새로고침(Page Reload) 시 상태 복원 대비 로직 뼈대
    // 브라우저가 새로고침되면 메모리에 있던 accessToken이 날아갑니다.
    // 따라서 백엔드의 HttpOnly 쿠키(Refresh Token)를 이용해 Access Token을 재발급받는 /api/auth/refresh API를 호출해야 합니다.
    const initializeAuth = async () => {
      try {
        // 백엔드에 refresh API가 구현되어 있다면 주석을 해제하고 사용합니다.
        /*
        import axios from 'axios';
        const response = await axios.post('/api/auth/refresh', {}, { withCredentials: true });
        const { accessToken, email, nickname } = response.data;
        setAuth(accessToken, { email, nickname });
        */
        
        // 현재는 refresh API가 없다고 가정하고 바로 렌더링을 허용합니다.
        console.log("App initialized. Refresh logic can be placed here.");
      } catch (error) {
        console.log("Silent login failed (no valid refresh token).", error);
      } finally {
        setIsInitializing(false);
      }
    };

    initializeAuth();
  }, [setAuth]);

  if (isInitializing) {
    return <div className="min-h-screen flex items-center justify-center bg-bg-base">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* 공개 경로 */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* 보호된 경로 (로그인한 유저만 접근 가능) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/board" element={<BoardList />} />
          <Route path="/board/write" element={<BoardWrite />} />
          <Route path="/board/:id" element={<BoardDetail />} />
          <Route path="/mypage" element={<Mypage />} />
        </Route>
        
        {/* 없는 경로로 접근 시 로그인 페이지로 리다이렉트 */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
