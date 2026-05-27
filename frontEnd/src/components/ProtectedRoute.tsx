import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import Navbar from './Navbar';

export const ProtectedRoute = () => {
  const { isAuthenticated } = useAuthStore();

  // 인증되지 않은 경우 로그인 페이지로 강제 이동
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 인증된 경우 상단 헤더와 하위 라우트(Outlet)를 렌더링
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
};
