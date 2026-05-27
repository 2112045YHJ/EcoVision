import api from './axios';
import type { PageResponse, PostResponseDto } from './board';

export interface MypageSummaryDto {
  nickname: string;
  totalPoints: number;
  avatarUrl?: string;
  email?: string;
  savedCarbon?: number;
}

export interface PointHistoryDto {
  id: number;
  amount: number;
  description: string;
  createdAt: string;
}

export interface CommentHistoryDto {
  id: number;
  postId: number;
  postTitle: string;
  content: string;
  createdAt: string;
}

export const fetchMypageSummary = async (): Promise<MypageSummaryDto> => {
  const { data } = await api.get<MypageSummaryDto>('/mypage/summary');
  return data;
};

export const fetchPointHistory = async (page: number = 0, size: number = 10): Promise<PageResponse<PointHistoryDto>> => {
  const { data } = await api.get<PageResponse<PointHistoryDto>>('/mypage/points', {
    params: { page, size }
  });
  return data;
};

export const updateProfile = async (nickname: string, avatarUrl?: string): Promise<void> => {
  await api.put('/mypage/profile', { nickname, avatarUrl });
};

export const fetchUserPosts = async (): Promise<PostResponseDto[]> => {
  const { data } = await api.get<PostResponseDto[]>('/mypage/posts');
  return data;
};

export const fetchUserComments = async (): Promise<CommentHistoryDto[]> => {
  const { data } = await api.get<CommentHistoryDto[]>('/mypage/comments');
  return data;
};
