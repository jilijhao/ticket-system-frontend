"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function ChatPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [username, setUsername] = useState("");
  const [userRole, setUserRole] = useState("user");
  const [loading, setLoading] = useState(true);

  const bottomRef = useRef<HTMLDivElement>(null);

  // ✅ 初始化用户名和角色
  useEffect(() => {
    if (typeof window !== "undefined") {
      setUsername(localStorage.getItem("username") || "匿名");
      setUserRole(localStorage.getItem("role") || "user");
    }
  }, []);

  // ✅ 获取历史消息
  useEffect(() => {
    if (!id) return;

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/");
      return;
    }

    setLoading(true);
    fetch(`http://127.0.0.1:8000/messages/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("历史消息:", data);

        if (Array.isArray(data)) {
          setMessages(data);
        } else {
          console.error("返回异常:", data);
          setMessages([]);
        }
      })
      .catch((err) => {
        console.error("获取历史消息失败:", err);
        setMessages([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id, router]);

  // ✅ WebSocket
  useEffect(() => {
    if (!id) return;

    const token = localStorage.getItem("token");
    if (!token) {
      alert("请先登录");
      router.push("/");
      return;
    }

    const socket = new WebSocket(
      `ws://127.0.0.1:8000/ws/${id}?token=${token}`
    );

    socket.onopen = () => {
      console.log("✅ 连接成功");
    };

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        setMessages((prev) => [...prev, msg]);
      } catch (e) {
        console.error("消息解析失败", e);
      }
    };

    socket.onerror = (err) => {
      console.error("WebSocket错误", err);
    };

    socket.onclose = () => {
      console.log("❌ WS断开");
    };

    setWs(socket);

    return () => socket.close();
  }, [id, router]);

  // ✅ 自动滚动
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ✅ 发送消息
  const sendMessage = () => {
    if (!input.trim()) return;

    if (!ws || ws.readyState !== WebSocket.OPEN) {
      toast.error("连接未建立");
      return;
    }

    const msg = {
      user: username,
      content: input,
    };

    ws.send(JSON.stringify(msg));
    setInput("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleBack = () => {
    router.push("/tickets");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      {/* 顶部导航栏 */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button
                onClick={handleBack}
                className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
              </button>
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mr-3">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800">
                  工单 #{id} 聊天
                </h1>
                <p className="text-sm text-gray-500">
                  与支持团队实时沟通
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                  <svg
                    className="w-4 h-4 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-700">
                    {username}
                  </span>
                  <span className={`text-xs ${userRole === "admin" ? "text-red-600 bg-red-100" : "text-blue-600 bg-blue-100"} px-2 py-0.5 rounded-full mt-1`}>
                    {userRole === "admin" ? "管理员" : "用户"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 聊天内容区 */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          {/* 聊天消息区域 */}
          <div className="h-[500px] overflow-y-auto p-6 bg-gray-50">
            {loading ? (
              <div className="flex justify-center items-center h-full">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">加载消息中...</p>
                </div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex justify-center items-center h-full">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">暂无消息</h3>
                  <p className="text-gray-500">开始对话吧！</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {Array.isArray(messages) &&
                  messages.map((msg, index) => {
                    const isMe = msg.user === username;
                    const isSystem = msg.user === "系统";

                    return (
                      <div
                        key={index}
                        className={`flex ${isMe ? "justify-end" : "justify-start"} ${isSystem ? "justify-center" : ""}`}
                      >
                        {!isMe && !isSystem && (
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3 mt-1">
                            <svg
                              className="w-4 h-4 text-blue-600"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                              />
                            </svg>
                          </div>
                        )}

                        <div className={`max-w-[70%] ${isSystem ? "w-full text-center" : ""}`}>
                          {!isSystem && (
                            <div className="flex items-center mb-1">
                              <span className={`text-xs font-medium ${isMe ? "text-blue-600" : "text-gray-600"}`}>
                                {msg.user || "未知用户"}
                              </span>
                              <span className="text-xs text-gray-400 ml-2">
                                刚刚
                              </span>
                            </div>
                          )}

                          <div
                            className={`rounded-2xl px-4 py-3 ${isMe
                              ? "bg-blue-600 text-white rounded-br-none"
                              : isSystem
                                ? "bg-gray-100 text-gray-600 text-center"
                                : "bg-white text-gray-800 border border-gray-200 rounded-bl-none"
                              } shadow-sm`}
                          >
                            <div className="whitespace-pre-wrap break-words">
                              {msg.content}
                            </div>
                          </div>
                        </div>

                        {isMe && !isSystem && (
                          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center ml-3 mt-1">
                            <svg
                              className="w-4 h-4 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                              />
                            </svg>
                          </div>
                        )}
                      </div>
                    );
                  })}
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          {/* 输入区域 */}
          <div className="border-t border-gray-200 p-4 bg-white">
            <div className="flex items-end space-x-3">
              <div className="flex-1">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="输入消息..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                  rows={3}
                />
                <div className="flex justify-between items-center mt-2">
                  <div className="flex space-x-2">
                    <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                        />
                      </svg>
                    </button>
                    <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </button>
                  </div>
                  <div className="text-sm text-gray-500">
                    {input.length}/500
                  </div>
                </div>
              </div>
              <button
                onClick={sendMessage}
                disabled={input.trim() === ""}
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>
                发送
              </button>
            </div>
          </div>
        </div>

        {/* 页脚信息 */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            设计灵感来自飞书 & 工单系统 • 实时聊天 • v1.0.0
          </p>
        </div>
      </div>
    </div>
  );
}