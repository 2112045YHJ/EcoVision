import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchPostDetails, deletePost, votePost, createComment, deleteComment, updateComment } from '../../api/board';
import parse, { Element } from 'html-react-parser';
import type { DOMNode, HTMLReactParserOptions } from 'html-react-parser';
import EmbedChart from '../../components/charts/EmbedChart';
import { useAuthStore } from '../../store/useAuthStore';
import { ArrowLeft, User, Clock, Loader2, ThumbsUp, ThumbsDown, Trash2, Edit2, Send, MessageSquare } from 'lucide-react';

const BoardDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [commentContent, setCommentContent] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingCommentContent, setEditingCommentContent] = useState('');

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ['post', id],
    queryFn: () => fetchPostDetails(Number(id)),
    enabled: !!id,
  });

  // 추천/비추천 Mutation
  const voteMutation = useMutation({
    mutationFn: ({ isDislike }: { isDislike: boolean }) => votePost(Number(id), isDislike),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post', id] });
    },
    onError: () => {
      alert('투표 처리에 실패했습니다. 다시 시도해 주세요.');
    }
  });

  // 게시글 삭제 Mutation
  const deletePostMutation = useMutation({
    mutationFn: () => deletePost(Number(id)),
    onSuccess: () => {
      alert('게시글이 삭제되었습니다.');
      navigate('/board');
    },
    onError: () => {
      alert('게시글 삭제에 실패했습니다.');
    }
  });

  // 댓글 등록 Mutation
  const createCommentMutation = useMutation({
    mutationFn: (content: string) => createComment(Number(id), content),
    onSuccess: () => {
      setCommentContent('');
      queryClient.invalidateQueries({ queryKey: ['post', id] });
    },
    onError: () => {
      alert('댓글 등록에 실패했습니다.');
    }
  });

  // 댓글 수정 Mutation
  const updateCommentMutation = useMutation({
    mutationFn: ({ commentId, content }: { commentId: number, content: string }) => updateComment(commentId, content),
    onSuccess: () => {
      setEditingCommentId(null);
      setEditingCommentContent('');
      queryClient.invalidateQueries({ queryKey: ['post', id] });
    },
    onError: () => {
      alert('댓글 수정에 실패했습니다.');
    }
  });

  // 댓글 삭제 Mutation
  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: number) => deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post', id] });
    },
    onError: () => {
      alert('댓글 삭제에 실패했습니다.');
    }
  });

  const handleVote = (isDislike: boolean) => {
    if (!user) {
      alert('로그인이 필요한 서비스입니다.');
      return;
    }
    voteMutation.mutate({ isDislike });
  };

  const handleDeletePost = () => {
    if (window.confirm('정말로 이 게시글을 삭제하시겠습니까?')) {
      deletePostMutation.mutate();
    }
  };

  const handleCreateComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('로그인이 필요한 서비스입니다.');
      return;
    }
    if (!commentContent.trim()) {
      alert('댓글 내용을 입력해주세요.');
      return;
    }
    createCommentMutation.mutate(commentContent);
  };

  const handleDeleteComment = (commentId: number) => {
    if (window.confirm('댓글을 삭제하시겠습니까?')) {
      deleteCommentMutation.mutate(commentId);
    }
  };

  // UUID 패턴을 포함한 /embed/ URL을 감지하는 정규식 (5개 그룹 UUID 형식 매칭 수정)
  const EMBED_URL_REGEX = /(?:https?:\/\/[^/\s]+)?\/embed\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;

  const parseOptions: HTMLReactParserOptions = {
    replace: (domNode: DOMNode) => {
      // 케이스 1: <a href="/embed/uuid"> 또는 <a href="http://localhost:5173/embed/uuid"> 형태
      if (domNode instanceof Element && domNode.name === 'a') {
        const href = domNode.attribs.href || '';
        const match = href.match(EMBED_URL_REGEX);
        if (match) {
          return <EmbedChart snapshotId={match[1]} />;
        }
      }

      // 케이스 2: 텍스트 노드에 직접 embed URL이 붙여넣어진 경우
      // ex) <p>http://localhost:5173/embed/uuid</p>
      if (domNode instanceof Element && ['p', 'div', 'span'].includes(domNode.name)) {
        const firstChild = domNode.children?.[0] as any;
        if (firstChild?.type === 'text') {
          const text: string = firstChild.data?.trim() || '';
          const match = text.match(EMBED_URL_REGEX);
          // 해당 p 태그 전체가 embed URL로만 구성된 경우에만 치환
          if (match && text === text.trim()) {
            return <EmbedChart snapshotId={match[1]} />;
          }
        }
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
        <p className="text-gray-500 font-medium">게시글을 불러오는 중입니다...</p>
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <p className="text-red-500 font-medium mb-4">게시글을 찾을 수 없습니다.</p>
        <button onClick={() => navigate('/board')} className="text-primary hover:underline">
          목록으로 돌아가기
        </button>
      </div>
    );
  }

  const isAuthor = user?.id === post.authorId;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Back Button */}
        <button 
          onClick={() => navigate('/board')}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-6 font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          목록으로 돌아가기
        </button>

        {/* Post Container */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          
          {/* Header */}
          <div className="p-8 border-b border-gray-100">
            <div className="flex justify-between items-start gap-4 mb-4">
              <h1 className="text-3xl font-bold text-gray-900 leading-tight flex items-center gap-2">
                {post.category === 'NOTICE' && (
                  <span className="bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded text-xs font-bold shrink-0">
                    공지
                  </span>
                )}
                {post.category === 'INFO_SHARE' && (
                  <span className="bg-green-50 text-green-600 border border-green-200 px-2 py-0.5 rounded text-xs font-bold shrink-0">
                    정보공유
                  </span>
                )}
                <span>{post.title}</span>
              </h1>
              
              {/* Author Actions */}
              {isAuthor && (
                <div className="flex items-center gap-2 shrink-0">
                  <button 
                    onClick={() => navigate(`/board/write?edit=${post.id}`)}
                    className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-primary transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-100"
                  >
                    <Edit2 className="w-4 h-4" />
                    수정
                  </button>
                  <button 
                    onClick={handleDeletePost}
                    className="flex items-center gap-1 text-sm font-medium text-red-500 hover:text-red-700 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    삭제
                  </button>
                </div>
              )}
            </div>
            
            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500">
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full">
                <User className="w-4 h-4 text-gray-400" />
                <span className="font-medium text-gray-700">{post.authorNickname}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                <span>{new Date(post.createdAt).toLocaleString()}</span>
              </div>
              <div className="text-gray-400">
                조회수 {post.viewCount ?? 0}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-8 border-b border-gray-100 prose prose-green max-w-none prose-img:rounded-xl">
            {parse(post.content, parseOptions)}
          </div>

          {/* Vote Section (추천/비추천) */}
          <div className="p-6 bg-gray-50/50 flex justify-center gap-4 border-b border-gray-100">
            <button
              onClick={() => handleVote(false)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-green-500 hover:text-green-600 transition-all font-medium shadow-sm hover:shadow active:scale-95"
            >
              <ThumbsUp className="w-5 h-5 text-green-500" />
              추천 {post.likeCount ?? 0}
            </button>
            
            <button
              onClick={() => handleVote(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-red-400 hover:text-red-500 transition-all font-medium shadow-sm hover:shadow active:scale-95"
            >
              <ThumbsDown className="w-5 h-5 text-red-400" />
              비추천 {post.dislikeCount ?? 0}
            </button>
          </div>

          {/* Comments Section */}
          <div className="p-8">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6">
              <MessageSquare className="w-5 h-5 text-primary" />
              댓글 {post.comments?.length ?? 0}
            </h3>

            {/* Comment Form */}
            <form onSubmit={handleCreateComment} className="mb-8 flex gap-3 items-start">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold uppercase shrink-0">
                {user?.nickname?.charAt(0) || 'G'}
              </div>
              <div className="flex-1 min-w-0">
                <textarea
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  placeholder="따뜻한 댓글을 남겨주세요."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent resize-none bg-gray-50/50 placeholder:text-gray-400 text-gray-700 outline-none transition-all"
                />
                <div className="flex justify-end mt-2">
                  <button
                    type="submit"
                    className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg font-medium transition-colors text-sm shadow-sm"
                  >
                    <Send className="w-4 h-4" />
                    댓글등록
                  </button>
                </div>
              </div>
            </form>

            {/* Comments List */}
            <div className="space-y-6">
              {post.comments && post.comments.length > 0 ? (
                post.comments.map((comment) => {
                  const isCommentAuthor = user?.id === comment.authorId;
                  const isEditing = editingCommentId === comment.id;
                  
                  return (
                    <div key={comment.id} className="flex gap-3">
                      <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold uppercase shrink-0 text-sm">
                        {comment.authorNickname?.charAt(0)}
                      </div>
                      
                      {isEditing ? (
                        <div className="flex-1 bg-gray-50 rounded-2xl px-5 py-4 relative">
                          <div className="flex items-center justify-between gap-4 mb-2">
                            <span className="font-semibold text-sm text-gray-800">{comment.authorNickname}</span>
                          </div>
                          <textarea
                            value={editingCommentContent}
                            onChange={(e) => setEditingCommentContent(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none bg-white text-gray-700 text-sm outline-none transition-all"
                            rows={2}
                          />
                          <div className="flex justify-end gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCommentId(null);
                                setEditingCommentContent('');
                              }}
                              className="px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded text-xs font-medium transition-colors"
                            >
                              취소
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!editingCommentContent.trim()) {
                                  alert('댓글 내용을 입력해주세요.');
                                  return;
                                }
                                updateCommentMutation.mutate({ commentId: comment.id, content: editingCommentContent });
                              }}
                              className="px-3 py-1 bg-primary hover:bg-primary-dark text-white rounded text-xs font-medium transition-colors"
                            >
                              저장
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 bg-gray-50 rounded-2xl px-5 py-4">
                          <div className="flex justify-between items-center w-full mb-1">
                            <div className="flex items-center gap-3">
                              <span className="font-semibold text-sm text-gray-800">{comment.authorNickname}</span>
                              <span className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleString()}</span>
                            </div>
                            
                            {/* Edit / Delete Buttons */}
                            {isCommentAuthor && (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    setEditingCommentId(comment.id);
                                    setEditingCommentContent(comment.content);
                                  }}
                                  className="text-gray-400 hover:text-primary transition-colors p-1 rounded hover:bg-gray-200/50"
                                  title="댓글 수정"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteComment(comment.id)}
                                  className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded hover:bg-gray-200/50"
                                  title="댓글 삭제"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                          <p className="text-gray-600 text-sm whitespace-pre-wrap leading-relaxed mt-1">
                            {comment.content}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-gray-400 text-sm">
                  등록된 댓글이 없습니다. 첫 댓글을 남겨보세요!
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default BoardDetail;
