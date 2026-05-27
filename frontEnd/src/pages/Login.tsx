import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import api from '../api/axios';
import { useAuthStore } from '../store/useAuthStore';

// 2. Zod 스키마 정의 (유효성 검사)
const loginSchema = z.object({
  email: z.string().email('올바른 이메일 형식을 입력해주세요.'),
  password: z.string().min(1, '비밀번호를 입력해주세요.'),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

export default function Login() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormInputs) => {
    try {
      const response = await api.post('/auth/login', data);
      const { accessToken, email, nickname, id } = response.data;
      
      // Zustand 스토어에 토큰 및 유저 정보 저장
      setAuth(accessToken, { id, email, nickname });
      
      // 로그인 성공 시 홈으로 리다이렉트
      navigate('/');
    } catch (error: any) {
      setError('root', {
        type: 'server',
        message: error.response?.data?.message || '로그인에 실패했습니다. 이메일과 비밀번호를 확인해주세요.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-bg-base flex flex-col justify-center items-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        
        {/* 상단 헤더 영역 */}
        <div className="bg-eco-green p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white text-eco-green mb-4 shadow-inner">
            <Leaf size={32} strokeWidth={2.5} />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-wide">EcoVision</h2>
          <p className="text-green-100 mt-2 text-sm">탄소 중립 데이터 커뮤니티에 오신 것을 환영합니다</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">이메일</label>
              <input
                type="email"
                {...register('email')}
                className={`w-full px-4 py-3 rounded-lg border ${errors.email ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:ring-2 focus:ring-trust-blue focus:border-transparent transition-colors`}
                placeholder="ecovision@example.com"
              />
              {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">비밀번호</label>
              <input
                type="password"
                {...register('password')}
                className={`w-full px-4 py-3 rounded-lg border ${errors.password ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:ring-2 focus:ring-trust-blue focus:border-transparent transition-colors`}
                placeholder="••••••••"
              />
              {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
            </div>

            {errors.root && (
              <div className="p-3 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm text-center font-medium">
                {errors.root.message}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 bg-eco-green hover:bg-green-700 text-white font-bold rounded-lg shadow-md transition-all duration-200 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? '로그인 중...' : '로그인'}
            </button>
          </form>

          <div className="mt-6 flex items-center">
            <div className="flex-grow border-t border-gray-200"></div>
            <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">또는</span>
            <div className="flex-grow border-t border-gray-200"></div>
          </div>

          {/* 소셜 로그인 버튼 영역 (EV-02 스토리보드 반영) */}
          <div className="mt-6 space-y-3">
            <button className="w-full flex items-center justify-center px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors bg-white text-gray-700 font-medium shadow-sm">
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5 mr-3" />
              구글로 로그인
            </button>
            <button className="w-full flex items-center justify-center px-4 py-3 rounded-lg hover:opacity-90 transition-opacity bg-[#FEE500] text-[#000000] font-medium shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="mr-3">
                <path d="M12 3C6.477 3 2 6.556 2 10.944c0 2.802 1.83 5.253 4.606 6.533-.217.798-1.127 4.14-1.282 4.773-.198.815.305.803.65.57.268-.18 4.254-2.887 5.922-4.004.68.096 1.383.148 2.104.148 5.523 0 10-3.556 10-7.944C24 6.556 19.523 3 12 3z"/>
              </svg>
              카카오로 로그인
            </button>
          </div>

          <div className="mt-8 text-center text-sm text-gray-600">
            아직 계정이 없으신가요?{' '}
            <Link to="/signup" className="font-semibold text-trust-blue hover:text-blue-800 transition-colors">
              회원가입
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
