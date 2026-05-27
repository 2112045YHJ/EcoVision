import api from './axios';

export interface PostRequestDto {
  title: string;
  content: string;
  category?: string;
}

export interface CommentResponseDto {
  id: number;
  content: string;
  authorNickname: string;
  authorId: number;
  createdAt: string;
  updatedAt: string;
}

export interface PostResponseDto {
  id: number;
  title: string;
  content: string;
  category: string;
  authorNickname: string;
  authorId: number;
  viewCount: number;
  likeCount: number;
  dislikeCount: number;
  commentCount: number;
  createdAt: string;
  updatedAt: string;
  comments?: CommentResponseDto[];
}

export interface PageResponse<T> {
  content: T[];
  pageable: any;
  totalElements: number;
  totalPages: number;
  last: boolean;
  size: number;
  number: number;
  isFirst?: boolean;
}

export const createPost = async (request: PostRequestDto): Promise<number> => {
  const { data } = await api.post<number>('/posts', request);
  return data;
};

export const fetchPosts = async (
  page: number = 0,
  size: number = 10,
  category?: string,
  searchType?: string,
  keyword?: string
): Promise<PageResponse<PostResponseDto>> => {
  const { data } = await api.get<PageResponse<PostResponseDto>>('/posts', {
    params: { page, size, category, searchType, keyword },
  });
  return data;
};

export const fetchPostDetails = async (id: number): Promise<PostResponseDto> => {
  const { data } = await api.get<PostResponseDto>(`/posts/${id}`);
  return data;
};

export const updatePost = async (id: number, request: PostRequestDto): Promise<void> => {
  await api.put(`/posts/${id}`, request);
};

export const deletePost = async (id: number): Promise<void> => {
  await api.delete(`/posts/${id}`);
};

export const votePost = async (id: number, isDislike: boolean): Promise<void> => {
  await api.post(`/posts/${id}/vote`, null, {
    params: { isDislike },
  });
};

export const createComment = async (postId: number, content: string): Promise<number> => {
  const { data } = await api.post<number>(`/posts/${postId}/comments`, { content });
  return data;
};

export const deleteComment = async (commentId: number): Promise<void> => {
  await api.delete(`/posts/comments/${commentId}`);
};

export const updateComment = async (commentId: number, content: string): Promise<void> => {
  await api.put(`/posts/comments/${commentId}`, { content });
};

