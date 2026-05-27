import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import api from '../api/axios';

// 2. Zod 스키마 정의 (강력한 유효성 검사)
const signupSchema = z.object({
  email: z.string().email('유효한 이메일 주소를 입력해주세요.'),
  nickname: z.string()
    .min(2, '닉네임은 2자 이상이어야 합니다.')
    .max(20, '닉네임은 20자 이하이어야 합니다.'),
  password: z.string()
    .min(8, '비밀번호는 최소 8자 이상이어야 합니다.')
    .regex(/^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/, '영문, 숫자, 특수문자(!@#$%^&*)를 모두 포함해야 합니다.'),
  passwordConfirm: z.string()
}).refine((data) => data.password === data.passwordConfirm, {
  message: "비밀번호가 일치하지 않습니다.",
  path: ["passwordConfirm"],
});

type SignupFormInputs = z.infer<typeof signupSchema>;

export default function Signup() {
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError
  } = useForm<SignupFormInputs>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupFormInputs) => {
    try {
      await api.post('/auth/signup', {
        email: data.email,
        password: data.password,
        nickname: data.nickname
      });
      
      alert('회원가입이 완료되었습니다. 로그인해주세요.');
      navigate('/login');
    } catch (error: any) {
      setError('root', {
        type: 'server',
        message: error.response?.data?.message || '회원가입 처리 중 오류가 발생했습니다.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-bg-base flex flex-col justify-center items-center p-4 font-sans py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        
        <div className="bg-trust-blue p-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white text-trust-blue mb-3 shadow-inner">
            <Leaf size={24} strokeWidth={2.5} />
          </div>
          <h2 className="text-xl font-bold text-white tracking-wide">EcoVision 회원가입</h2>
          <p className="text-blue-100 mt-1 text-sm">지구를 지키는 여정에 동참하세요</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">이메일</label>
              <input
                type="email"
                {...register('email')}
                className={`w-full px-4 py-2.5 rounded-lg border ${errors.email ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:ring-2 focus:ring-trust-blue outline-none transition-colors`}
                placeholder="ecovision@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">닉네임</label>
              <input
                type="text"
                {...register('nickname')}
                className={`w-full px-4 py-2.5 rounded-lg border ${errors.nickname ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:ring-2 focus:ring-trust-blue outline-none transition-colors`}
                placeholder="에코히어로"
              />
              {errors.nickname && <p className="mt-1 text-xs text-red-500">{errors.nickname.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">비밀번호</label>
              <input
                type="password"
                {...register('password')}
                className={`w-full px-4 py-2.5 rounded-lg border ${errors.password ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:ring-2 focus:ring-trust-blue outline-none transition-colors`}
                placeholder="영문, 숫자, 특수문자 조합 8자 이상"
              />
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">비밀번호 확인</label>
              <input
                type="password"
                {...register('passwordConfirm')}
                className={`w-full px-4 py-2.5 rounded-lg border ${errors.passwordConfirm ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:ring-2 focus:ring-trust-blue outline-none transition-colors`}
                placeholder="비밀번호 다시 입력"
              />
              {errors.passwordConfirm && <p className="mt-1 text-xs text-red-500">{errors.passwordConfirm.message}</p>}
            </div>

            {errors.root && (
              <div className="p-3 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm text-center font-medium mt-2">
                {errors.root.message}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 bg-trust-blue hover:bg-blue-700 text-white font-bold rounded-lg shadow-md transition-all duration-200 transform hover:-translate-y-0.5 mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? '가입 처리 중...' : '가입하기'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            이미 계정이 있으신가요?{' '}
            <Link to="/login" className="font-semibold text-eco-green hover:text-green-800 transition-colors">
              로그인
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
