import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { fetchPosts } from '../../api/board';
import { FileText, Edit3, Eye, MessageSquare, ThumbsUp, Search, X } from 'lucide-react';

const BoardList: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  
  // 검색 관련 상태
  const [searchType, setSearchType] = useState('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState<{ type: string; keyword: string } | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['posts', page, selectedCategory, activeSearch],
    queryFn: () => fetchPosts(
      page, 
      10, 
      selectedCategory === 'ALL' ? undefined : selectedCategory,
      activeSearch?.type,
      activeSearch?.keyword
    ),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) {
      setActiveSearch(null);
      setPage(0);
      return;
    }
    // 공백 제외 최소 2글자 검증
    const stripped = searchInput.replace(/\s+/g, '');
    if (stripped.length < 2) {
      alert('검색어는 공백을 제외하고 2글자 이상 입력해야 합니다.');
      return;
    }
    setActiveSearch({ type: searchType, keyword: searchInput });
    setPage(0);
  };

  const handleReset = () => {
    setSearchInput('');
    setActiveSearch(null);
    setPage(0);
  };

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <FileText className="text-primary w-8 h-8" />
              탄소 중립 커뮤니티
            </h1>
            <p className="text-gray-500 mt-2">나만의 대시보드 스냅샷을 공유하고 다른 사람들과 소통해 보세요.</p>
          </div>
          <button
            onClick={() => navigate('/board/write')}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl shadow-md transition-all font-medium whitespace-nowrap"
          >
            <Edit3 className="w-5 h-5" />
            새 글 작성하기
          </button>
        </div>

        {/* Category Filter Tabs and Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div className="flex gap-2">
            {[
              { key: 'ALL', label: '전체' },
              { key: 'NOTICE', label: '공지' },
              { key: 'INFO_SHARE', label: '정보공유' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setSelectedCategory(tab.key);
                  setPage(0);
                }}
                className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
                  selectedCategory === tab.key
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white text-gray-500 hover:text-gray-800 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearch} className="flex items-center w-full md:max-w-md bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
            <select
              value={searchType}
              onChange={(e) => setSearchType(e.target.value)}
              className="px-3 py-2 bg-gray-50 text-xs font-bold text-gray-600 border-r border-gray-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL">전체</option>
              <option value="TITLE_CONTENT">제목/내용</option>
              <option value="TITLE">제목</option>
              <option value="CONTENT">내용</option>
              <option value="AUTHOR">글쓴이</option>
            </select>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="검색어를 입력해 주세요 (최소 2글자)"
              className="flex-1 px-3 py-2 text-sm text-gray-800 focus:outline-none"
            />
            {activeSearch && (
              <button
                type="button"
                onClick={handleReset}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                title="검색 초기화"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-2 bg-primary hover:bg-primary-dark text-white text-xs font-bold transition-colors flex items-center gap-1 shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              검색
            </button>
          </form>
        </div>

        {/* List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <ul className="divide-y divide-gray-100">
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <li key={i} className="p-6 animate-pulse flex flex-col gap-3">
                  <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-100 rounded w-1/4"></div>
                </li>
              ))
            ) : isError ? (
              <li className="p-12 text-center text-red-500 font-medium">게시글을 불러오지 못했습니다.</li>
            ) : data?.content.length === 0 ? (
              <li className="p-12 text-center text-gray-500 font-medium">해당 카테고리의 게시글이 없습니다. 첫 번째 게시글을 작성해 보세요!</li>
            ) : (
              data?.content.map((post) => (
                <li 
                  key={post.id} 
                  onClick={() => navigate(`/board/${post.id}`)}
                  className="p-6 hover:bg-green-50/50 cursor-pointer transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-gray-900 line-clamp-1 flex items-center gap-2">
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
                    </h3>
                    <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                      <span className="font-medium text-primary">{post.authorNickname}</span>
                      <span>•</span>
                      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Status indicators */}
                  <div className="flex items-center gap-4 text-sm text-gray-400 self-end sm:self-center shrink-0">
                    <div className="flex items-center gap-1" title="조회수">
                      <Eye className="w-4 h-4" />
                      <span>{post.viewCount ?? 0}</span>
                    </div>
                    <div className="flex items-center gap-1" title="댓글수">
                      <MessageSquare className="w-4 h-4" />
                      <span>{post.commentCount ?? 0}</span>
                    </div>
                    <div className="flex items-center gap-1" title="추천수">
                      <ThumbsUp className="w-4 h-4" />
                      <span>{post.likeCount ?? 0}</span>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 disabled:opacity-50 hover:bg-gray-50"
            >
              이전
            </button>
            <span className="px-4 py-2 text-gray-700 font-medium">
              {page + 1} / {data.totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(data.totalPages - 1, p + 1))}
              disabled={page >= data.totalPages - 1}
              className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 disabled:opacity-50 hover:bg-gray-50"
            >
              다음
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default BoardList;
