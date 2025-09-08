import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import axiosInstance from "../utils/axios";

const roles = ["Designer", "Reviewer", "Product Manager", "Developer"];

const severityStyles = {
  high: {
    border: "border-red-500",
    bg: "bg-red-500/10",
    badge: "bg-red-500",
  },
  medium: {
    border: "border-yellow-500",
    bg: "bg-yellow-500/10",
    badge: "bg-yellow-500",
  },
  low: {
    border: "border-green-500",
    bg: "bg-green-500/10",
    badge: "bg-green-500",
  },
  default: {
    border: "border-gray-500",
    bg: "bg-gray-500/10",
    badge: "bg-gray-500",
  },
};



const FeedbackViewer = () => {
  const imgRef = useRef(null);
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [displayDimensions, setDisplayDimensions] = useState({ width: 0, height: 0 });
  const [imageOffset, setImageOffset] = useState({ left: 0, top: 0 });
  const [selectedRole, setSelectedRole] = useState("All");
  const [selectedFeedback, setSelectedFeedback] = useState(null); // Add this state
  const [feedback, setFeedback] = useState([]);
  const [imageData, setImageData] = useState(null);
  const { imageId } = useParams();

  const [comments, setComments] = useState({});
  const [newComment, setNewComment] = useState({});

  // Add these helper functions
  const addComment = (feedbackIdx, commentText) => {
    if (!commentText.trim()) return;
    
    setComments(prev => ({
      ...prev,
      [feedbackIdx]: [
        ...(prev[feedbackIdx] || []),
        {
          id: Date.now(),
          text: commentText,
          author: 'Current User',
          timestamp: new Date().toISOString(),
        }
      ]
    }));
    
    setNewComment(prev => ({
      ...prev,
      [feedbackIdx]: ''
    }));
  };

  const handleCommentSubmit = (feedbackIdx, e) => {
    e.preventDefault();
    addComment(feedbackIdx, newComment[feedbackIdx]);
  };

  // Add function to handle overlay click
  const handleOverlayClick = (feedbackItem, index) => {
    setSelectedFeedback(index);
    // Scroll to the feedback item in the list
    const feedbackElement = document.getElementById(`feedback-${index}`);
    if (feedbackElement) {
      feedbackElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  useEffect(() => {
    const fetchImage = async () => {
      const response = await axiosInstance.get(`/api/images/get/${imageId}`);
      setImageData(response.data);
      setFeedback(response.data.feedbackItems);
      console.log("Fetched image data:", response.data);
    };
    fetchImage();
  }, [imageId]);

  // Track both natural and display dimensions
  useEffect(() => {
    const updateLayout = () => {
      if (!imgRef.current || !containerRef.current) return;

      setDimensions({
        width: imgRef.current.naturalWidth,
        height: imgRef.current.naturalHeight,
      });
      setDisplayDimensions({
        width: imgRef.current.clientWidth,
        height: imgRef.current.clientHeight,
      });

      // Compute img's offset inside the positioned container
      const imgRect = imgRef.current.getBoundingClientRect();
      const containerRect = containerRef.current.getBoundingClientRect();
      setImageOffset({
        left: Math.round(imgRect.left - containerRect.left),
        top: Math.round(imgRect.top - containerRect.top),
      });
    };

    updateLayout();
    window.addEventListener('resize', updateLayout);
    const containerEl = containerRef.current;
    if (containerEl) containerEl.addEventListener('scroll', updateLayout);
    return () => {
      window.removeEventListener('resize', updateLayout);
      if (containerEl) containerEl.removeEventListener('scroll', updateLayout);
    };
  }, [imageData]);

  // Calculate scale factors for coordinate mapping
  const scaleX = displayDimensions.width / dimensions.width || 1;
  const scaleY = displayDimensions.height / dimensions.height || 1;

  // Filter feedback by selected role
  const filteredFeedback =
    selectedRole === "All"
      ? feedback
      : feedback.filter((item) => 
          item.roleTags?.some(tag => tag.toLowerCase() === selectedRole.toLowerCase())
        );

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Left: Image Container with constrained size */}
      <div className="flex-shrink-0 m-auto">
        <div 
          ref={containerRef}
          className="relative inline-block max-w-4xl max-h-screen overflow-auto border border-gray-200 rounded-lg"
          style={{ maxWidth: '800px', maxHeight: '600px' }}
        >
        {console.log("Rendering image with path:", imageData?.path)}
          <img
            ref={imgRef}
            src={imageData?.path ? `${import.meta.env.VITE_API_BASE_URL}/${imageData.path}` : ''}
            alt="Uploaded design"
            className="w-full h-auto max-w-full max-h-full object-contain rounded-lg shadow"
            onLoad={(e) => {
              setDimensions({
                width: e.target.naturalWidth,
                height: e.target.naturalHeight,
              });
              setDisplayDimensions({
                width: e.target.clientWidth,
                height: e.target.clientHeight,
              });
            }}
          />
          
          {/* Anchor that matches the rendered <img> box; overlays are relative to this */}
          <div
            className="absolute"
            style={{
              left: `${imageOffset.left}px`,
              top: `${imageOffset.top}px`,
              width: `${displayDimensions.width}px`,
              height: `${displayDimensions.height}px`,
            }}
          >
            {filteredFeedback?.map((item, idx) => {
              if (!item.coords || !dimensions.width || !displayDimensions.width) return null;
              let { x, y, width, height } = item.coords;
              /* ------- resize in respect to ai image */
              const originalWidth = item.oriSize.width;
              const originalHeight = item.oriSize.height;
              const resWidth = item.imageSize.width;
              const resHeight = item.imageSize.height;

              const xScale = originalWidth/resWidth;
              const yScale = originalHeight/resHeight;

              x = x * xScale;
              y = y * yScale;
              width = width * xScale;
              height = height * yScale;

              /* --------------------------------------- */
              const scaledX = x * scaleX;
              const scaledY = y * scaleY;
              const scaledWidth = width * scaleX;
              const scaledHeight = height * scaleY;

              const color = severityStyles[item.severity] || severityStyles.default;
              const isSelected = selectedFeedback === idx;

              return (
                <div
                  key={idx}
                  role="button"
                  tabIndex={0}
                  aria-label={`Feedback ${idx + 1}: ${item.text}`}
                  className={`absolute border-2 ${color.border} ${color.bg} cursor-pointer transition-all duration-200 rounded-lg ${
                    isSelected 
                      ? 'border-4 shadow-lg ring-2 ring-blue-300 z-30' 
                      : 'hover:shadow-md z-20'
                  }`}
                  style={{ 
                    left: `${scaledX}px`, 
                    top: `${scaledY}px`, 
                    width: `${scaledWidth}px`, 
                    height: `${scaledHeight}px` 
                  }}
                  onClick={() => handleOverlayClick(item, idx)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      handleOverlayClick(item, idx);
                    }
                  }}
                >
                  <span
                    className={`absolute -top-2 -left-2 ${color.badge} text-white text-xs w-6 h-6 rounded-full font-semibold shadow-md flex items-center justify-center`}
                  >
                    {idx + 1}
                  </span>
                  <span
                    className={`absolute -top-1 -right-1 ${color.badge} text-white text-xs px-1 py-0.5 rounded text-[10px] font-semibold`}
                  >
                    {item.severity?.charAt(0).toUpperCase()}
                  </span>
                  {(scaledWidth < 100 || scaledHeight < 50) && (
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-black/90 text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity pointer-events-none z-40">
                      {item.text.substring(0, 50)}...
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Feedback list + filters */}
      <div className="flex-1 min-w-0">
        <div className="mb-6">
          <label className="block font-semibold mb-2">Filter by Role:</label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full md:w-auto border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="All">All Roles</option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-lg">
            Feedback ({filteredFeedback?.length || 0})
          </h3>
          
          {filteredFeedback?.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No feedback found for the selected role.
            </p>
          ) : (
            <ul className="space-y-6">
              {filteredFeedback?.map((item, idx) => {
                const color = severityStyles[item.severity] || severityStyles.default;
                const feedbackComments = comments[idx] || [];
                const isSelected = selectedFeedback === idx;
                
                return (
                  <li
                    id={`feedback-${idx}`} // Add ID for scrolling
                    key={idx}
                    className={`p-4 border-l-4 ${color.border} bg-white rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer ${
                      isSelected ? 'ring-2 ring-blue-300 shadow-lg' : ''
                    }`}
                    onClick={() => setSelectedFeedback(idx)}
                  >
                    {/* Add feedback number for easier identification */}
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="bg-gray-100 text-gray-700 text-sm px-2 py-1 rounded-full font-semibold">
                          #{idx + 1}
                        </span>
                        <span className={`inline-block ${color.badge} text-white text-xs px-2 py-1 rounded-full font-semibold`}>
                          {item.severity?.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        {item.roleTags?.map((role, roleIdx) => (
                          <span 
                            key={roleIdx}
                            className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
                          >
                            {role}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <p className="text-gray-800 mb-4">{item.text}</p>
                    
                    {/* Comments Section - Same as your original */}
                    <div className="border-t border-gray-100 pt-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.955 8.955 0 01-4.126-.98L3 20l1.98-5.126A8.955 8.955 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
                          </svg>
                          <span>Comments ({feedbackComments.length})</span>
                        </h4>
                      </div>

                      {/* Existing Comments */}
                      {feedbackComments.length > 0 && (
                        <div className="space-y-3 mb-4">
                          {feedbackComments.map((comment) => (
                            <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-2">
                                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                    <span className="text-white text-xs font-semibold">
                                      {comment.author.charAt(0).toUpperCase()}
                                    </span>
                                  </div>
                                  <span className="text-sm font-medium text-gray-700">
                                    {comment.author}
                                  </span>
                                </div>
                                <span className="text-xs text-gray-500">
                                  {new Date(comment.timestamp).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                              </div>
                              <p className="text-sm text-gray-800">{comment.text}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Add Comment Form */}
                      <form onSubmit={(e) => handleCommentSubmit(idx, e)} className="space-y-3">
                        <div className="flex space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-sm font-semibold">U</span>
                          </div>
                          <div className="flex-1">
                            <textarea
                              value={newComment[idx] || ''}
                              onChange={(e) => setNewComment(prev => ({
                                ...prev,
                                [idx]: e.target.value
                              }))}
                              placeholder="Add a comment..."
                              rows={2}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                            />
                          </div>
                        </div>
                        
                        <div className="flex justify-end space-x-2 ml-11">
                          <button
                            type="button"
                            onClick={() => setNewComment(prev => ({
                              ...prev,
                              [idx]: ''
                            }))}
                            className="px-3 py-1 text-xs text-gray-600 hover:text-gray-800 transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={!newComment[idx]?.trim()}
                            className="px-4 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            Comment
                          </button>
                        </div>
                      </form>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeedbackViewer;
