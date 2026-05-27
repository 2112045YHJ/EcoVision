import React, { useRef, useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Editor } from '@toast-ui/react-editor';
import '@toast-ui/editor/dist/toastui-editor.css';
import { createPost, updatePost, fetchPostDetails } from '../../api/board';
import type { PostRequestDto } from '../../api/board';
import { Save, ArrowLeft, Info, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

const BoardWrite: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const editorRef = useRef<Editor>(null);
  const { user } = useAuthStore();
  
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('GENERAL');
  const [hasSetContent, setHasSetContent] = useState(false);

  // 수정 모드일 경우 기존 게시글 정보 가져오기
  const { data: postData, isLoading: isPostLoading } = useQuery({
    queryKey: ['post', editId],
    queryFn: () => fetchPostDetails(Number(editId)),
    enabled: !!editId,
  });

  // 에디터에 기존 내용 채워넣기
  useEffect(() => {
    if (postData && editorRef.current && !hasSetContent) {
      setTitle(postData.title);
      setCategory(postData.category || 'GENERAL');
      editorRef.current.getInstance().setHTML(postData.content);
      setHasSetContent(true);
    }
  }, [postData, hasSetContent]);

  const mutation = useMutation({
    mutationFn: (request: PostRequestDto) => {
      if (editId) {
        return updatePost(Number(editId), request);
      } else {
        return createPost(request);
      }
    },
    onSuccess: (data) => {
      alert(editId ? '게시글이 성공적으로 수정되었습니다.' : '게시글이 성공적으로 등록되었습니다.');
      navigate(editId ? `/board/${editId}` : `/board/${data}`);
    },
    onError: (error) => {
      console.error(error);
      alert(editId ? '게시글 수정에 실패했습니다.' : '게시글 등록에 실패했습니다. 다시 시도해 주세요.');
    }
  });

  const handleSubmit = () => {
    if (!title.trim()) {
      alert('제목을 입력해 주세요.');
      return;
    }
    
    // HTML 형태로 컨텐츠 가져오기
    const content = editorRef.current?.getInstance().getHTML();
    
    if (!content || content === '<p><br></p>') {
      alert('본문을 입력해 주세요.');
      return;
    }

    mutation.mutate({ title, content, category });
  };

  if (editId && isPostLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
        <p className="text-gray-500 font-medium">게시글 정보를 불러오는 중입니다...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Header */}
        <div className="border-b border-gray-100 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3 w-full">
            <button 
              onClick={() => navigate(editId ? `/board/${editId}` : '/board')}
              className="text-gray-400 hover:text-gray-600 transition-colors shrink-0"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white font-medium text-gray-700 outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shrink-0"
            >
              <option value="GENERAL">일반</option>
              <option value="INFO_SHARE">정보공유</option>
              {user?.role === 'ADMIN' && <option value="NOTICE">공지</option>}
            </select>
            <input 
              type="text" 
              placeholder="제목을 입력하세요" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-2xl font-bold text-gray-900 border-none outline-none bg-transparent flex-1 placeholder:text-gray-300 focus:ring-0"
            />
          </div>
          <button
            onClick={handleSubmit}
            disabled={mutation.isPending}
            className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Save className="w-5 h-5" />
            {mutation.isPending ? '저장 중...' : (editId ? '수정완료' : '등록하기')}
          </button>
        </div>

        <div className="bg-blue-50 border-b border-blue-100 px-6 py-3 flex items-start sm:items-center gap-3 text-sm text-blue-800">
          <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5 sm:mt-0" />
          <p>
            <strong>차트 삽입 방법:</strong> 대시보드의 [공유하기] 버튼을 클릭하여 URL을 복사한 뒤,
            본문에 <span className="bg-white px-2 py-0.5 rounded border border-blue-200 text-blue-600 font-mono text-xs">Ctrl+V</span>로 그냥 붙여넣기만 하세요! 게시글 저장 후 차트가 자동으로 렌더링됩니다.
          </p>
        </div>

        {/* Toast UI Editor */}
        <div className="p-0">
          <Editor
            ref={editorRef}
            initialValue="내용을 입력하세요."
            previewStyle="vertical"
            height="600px"
            initialEditType="wysiwyg"
            useCommandShortcut={true}
            hideModeSwitch={true}
            toolbarItems={[
              ['heading', 'bold', 'italic', 'strike'],
              ['hr', 'quote'],
              ['ul', 'ol', 'task', 'indent', 'outdent'],
              ['table', 'image', 'link'],
              ['code', 'codeblock']
            ]}
          />
        </div>
      </div>
    </div>
  );
};

export default BoardWrite;

