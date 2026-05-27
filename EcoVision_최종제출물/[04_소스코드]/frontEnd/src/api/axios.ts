import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';

// 기본 Axios 인스턴스 생성
const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // 백엔드의 HttpOnly 쿠키(Refresh Token)를 주고받기 위해 필수
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    // Zustand 스토어에서 accessToken 가져오기
    // Zustand v4+에서는 getState()를 통해 외부에서 상태에 접근 가능
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor (선택 사항: Access Token 만료 시 자동 재발급 로직 추가 가능)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // 401 Unauthorized 에러이고, 아직 재시도하지 않은 요청일 경우 (무한 루프 방지)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // 백엔드의 /api/auth/refresh 엔드포인트를 호출하여 쿠키의 refreshToken으로 새 accessToken 발급 요청
        // const { data } = await axios.post('/api/auth/refresh', {}, { withCredentials: true });
        // useAuthStore.getState().setAuth(data.accessToken, data.user);
        // originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        // return api(originalRequest);
        
        // 당장 refresh 엔드포인트가 구현되지 않았다면 로그아웃 처리
        console.warn('토큰이 만료되었습니다. 다시 로그인해주세요.');
        useAuthStore.getState().logout();
      } catch (refreshError) {
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
