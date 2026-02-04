import React, { useState, useEffect } from 'react';
import { 
  Code, 
  BookOpen, 
  Terminal, 
  Play, 
  Copy, 
  Check, 
  ChevronRight, 
  Menu, 
  X, 
  FileSpreadsheet, 
  Mail, 
  Clock, 
  Zap,
  ExternalLink,
  Github
} from 'lucide-react';

// --- 資料內容 (課程與範例) ---

const CURRICULUM = [
  {
    id: 1,
    title: "GAS 基礎與環境",
    level: "入門",
    icon: <Terminal className="w-5 h-5 text-green-400" />,
    description: "了解什麼是 Google Apps Script，以及如何開啟你的第一個專案。",
    content: `
      ### 什麼是 GAS?
      Google Apps Script (GAS) 是一個基於 JavaScript 的雲端腳本語言。它讓你能夠擴充 Google 服務（如 Sheets, Docs, Gmail）的功能。

      ### 第一步：Hello World
      我們不需要安裝任何軟體，直接在瀏覽器就能寫程式。
      
      1. 開啟 Google 試算表
      2. 點選上方選單 **擴充功能** > **Apps Script**
      3. 在編輯器中貼上以下程式碼
    `,
    code: `function myFunction() {
  // 這是你的第一個 GAS 函式
  Logger.log("Hello, GAS World!");
}`,
    explanation: "Logger.log 是 GAS 中的 console.log，用來在執行紀錄中查看結果。"
  },
  {
    id: 2,
    title: "讀寫試算表 (SpreadsheetApp)",
    level: "基礎",
    icon: <FileSpreadsheet className="w-5 h-5 text-green-400" />,
    description: "學會如何讀取儲存格資料，並寫入新的內容。",
    content: `
      ### 核心概念
      操作試算表的階層通常是：
      **App (應用程式)** > **Spreadsheet (檔案)** > **Sheet (分頁)** > **Range (範圍)**

      下面的範例會選取當前活躍的分頁，並在 A1 儲存格寫入資料。
    `,
    code: `function writeToSheet() {
  // 1. 取得當前活躍的試算表
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  // 2. 選取 A1 儲存格並設定值
  sheet.getRange("A1").setValue("學習 GAS 很有趣！");
  
  // 3. 讀取該值並印出
  const value = sheet.getRange("A1").getValue();
  Logger.log("讀取到的值: " + value);
}`,
    explanation: "getActiveSpreadsheet() 只能在綁定該試算表的腳本中使用。如果是獨立腳本，需使用 openById()。"
  },
  {
    id: 3,
    title: "自動寄送 Email (GmailApp)",
    level: "中階",
    icon: <Mail className="w-5 h-5 text-red-400" />,
    description: "結合試算表資料，自動寄送客製化 Email。",
    content: `
      ### Gmail 自動化
      GAS 最強大的功能之一就是能存取 Gmail。你可以用它來做報表自動寄送、通知系統等。
      
      **注意：** 每日寄信數量有限制（一般帳號約 100 封/天，Workspace 帳號更多）。
    `,
    code: `function sendEmailNotification() {
  const recipient = "user@example.com";
  const subject = "GAS 自動通知";
  const body = "你好，這是一封由 Google Apps Script 自動寄出的信件！";
  
  // 寄送郵件
  GmailApp.sendEmail(recipient, subject, body);
  
  Logger.log("郵件已發送給 " + recipient);
}`,
    explanation: "初次執行時，Google 會跳出視窗要求你授權存取 Gmail 權限，這是正常的。"
  },
  {
    id: 4,
    title: "觸發條件 (Triggers)",
    level: "進階",
    icon: <Clock className="w-5 h-5 text-blue-400" />,
    description: "讓程式在特定時間或特定事件發生時自動執行。",
    content: `
      ### 讓腳本自動跑起來
      你不需要手動按執行。GAS 提供了兩種類型的觸發器：
      
      1. **簡單觸發器 (Simple Triggers)**: 如 onEdit, onOpen (無需授權即可跑簡單邏輯)。
      2. **安裝觸發器 (Installable Triggers)**: 時間驅動 (Time-driven) 或更複雜的事件。
    `,
    code: `// 這是一個簡單觸發器，當使用者編輯儲存格時會自動執行
function onEdit(e) {
  const range = e.range; // 編輯的範圍
  const sheet = range.getSheet();
  
  // 如果編輯的是 A 欄 (Column 1)
  if (range.getColumn() === 1) {
    // 在隔壁 B 欄蓋上時間戳記
    range.offset(0, 1).setValue(new Date());
  }
}`,
    explanation: "onEdit 函式名稱是保留字。參數 e 包含了事件物件（如編輯了哪個儲存格）。"
  },
  {
    id: 5,
    title: "外部 API 連接 (UrlFetchApp)",
    level: "專家",
    icon: <Zap className="w-5 h-5 text-yellow-400" />,
    description: "讓 GAS 與外部世界溝通，例如抓取股價、天氣或傳送 Line 通知。",
    content: `
      ### 連接全世界
      使用 \`UrlFetchApp\` 可以發送 HTTP 請求 (GET/POST)。
      這讓你可以將 GAS 作為一個輕量級的後端服務。
    `,
    code: `function fetchUserData() {
  const url = 'https://jsonplaceholder.typicode.com/users/1';
  
  // 發送 GET 請求
  const response = UrlFetchApp.fetch(url);
  const data = JSON.parse(response.getContentText());
  
  Logger.log("使用者姓名: " + data.name);
  Logger.log("使用者 Email: " + data.email);
}`,
    explanation: "如果要串接 Line Notify 或 Slack，通常會使用 HTTP POST 方法傳送 payload。"
  }
];

// --- 組件 ---

const Header = ({ setView, activeView, toggleMenu, isMenuOpen }) => (
  <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between h-16">
        <div className="flex items-center cursor-pointer" onClick={() => setView('home')}>
          <div className="bg-green-600 p-2 rounded-lg mr-3">
            <Code className="text-white h-6 w-6" />
          </div>
          <span className="text-white text-xl font-bold tracking-wider">GAS <span className="text-green-400">核心實驗室</span></span>
        </div>
        
        {/* Desktop Menu */}
        <div className="hidden md:block">
          <div className="ml-10 flex items-baseline space-x-4">
            {['home', 'curriculum', 'resources'].map((item) => (
              <button
                key={item}
                onClick={() => setView(item)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeView === item 
                    ? 'text-green-400 bg-slate-800' 
                    : 'text-gray-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {item === 'home' ? '首頁' : item === 'curriculum' ? '課程內容' : '常用資源'}
              </button>
            ))}
            <a 
              href="#" 
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              onClick={(e) => { e.preventDefault(); alert("實際專案中，這裡會連結到 Google 官方文件！"); }}
            >
              官方文件
            </a>
          </div>
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden">
          <button onClick={toggleMenu} className="text-gray-400 hover:text-white p-2">
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
    </div>

    {/* Mobile Menu Panel */}
    {isMenuOpen && (
      <div className="md:hidden bg-slate-900 border-b border-slate-800">
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
           {['home', 'curriculum', 'resources'].map((item) => (
              <button
                key={item}
                onClick={() => { setView(item); toggleMenu(); }}
                className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium ${
                  activeView === item ? 'text-green-400 bg-slate-800' : 'text-gray-300'
                }`}
              >
                 {item === 'home' ? '首頁' : item === 'curriculum' ? '課程內容' : '常用資源'}
              </button>
            ))}
        </div>
      </div>
    )}
  </nav>
);

const Hero = ({ onStart }) => (
  <div className="relative bg-slate-900 overflow-hidden">
    <div className="max-w-7xl mx-auto">
      <div className="relative z-10 pb-8 bg-slate-900 sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
        <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
          <div className="sm:text-center lg:text-left">
            <h1 className="text-4xl tracking-tight font-extrabold text-white sm:text-5xl md:text-6xl">
              <span className="block xl:inline">掌握自動化的力量</span>{' '}
              <span className="block text-green-400 xl:inline">Google Apps Script</span>
            </h1>
            <p className="mt-3 text-base text-gray-400 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
              不需要複雜的環境設定。使用您熟悉的 JavaScript，串聯 Google Sheets, Gmail, Docs 與 Forms。讓繁瑣的工作自動化，釋放您的生產力。
            </p>
            <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
              <div className="rounded-md shadow">
                <button
                  onClick={onStart}
                  className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-slate-900 bg-green-400 hover:bg-green-500 md:py-4 md:text-lg md:px-10 transition-all"
                >
                  開始學習
                  <ChevronRight className="ml-2 h-5 w-5" />
                </button>
              </div>
              <div className="mt-3 sm:mt-0 sm:ml-3">
                <button
                   onClick={() => alert("這將會導向 Google 的官方教學文件。")}
                   className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-green-100 bg-green-900 bg-opacity-40 hover:bg-opacity-60 md:py-4 md:text-lg md:px-10 transition-all"
                >
                  查看範例
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
    <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 bg-slate-800 flex items-center justify-center overflow-hidden">
      <div className="p-8 opacity-80 rotate-3 transform scale-110">
         <div className="bg-slate-900 p-6 rounded-xl shadow-2xl border border-slate-700 font-mono text-sm text-gray-300 w-full max-w-lg">
            <div className="flex space-x-2 mb-4">
               <div className="w-3 h-3 rounded-full bg-red-500"></div>
               <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
               <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <p><span className="text-purple-400">function</span> <span className="text-yellow-300">boostProductivity</span>() {'{'}</p>
            <p className="pl-4 text-gray-500">// 連接你的試算表</p>
            <p className="pl-4"><span className="text-blue-400">const</span> sheet = <span className="text-green-400">SpreadsheetApp</span>.getActive();</p>
            <p className="pl-4 text-gray-500">// 自動處理資料</p>
            <p className="pl-4"><span className="text-blue-400">const</span> tasks = sheet.getDataRange().getValues();</p>
            <p className="pl-4 text-gray-500">// 享受自由時間</p>
            <p className="pl-4"><span className="text-green-400">Logger</span>.log(<span className="text-orange-300">"Work Done!"</span>);</p>
            <p>{'}'}</p>
         </div>
      </div>
    </div>
  </div>
);

const LessonCard = ({ lesson, onClick }) => (
  <div 
    onClick={() => onClick(lesson)}
    className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10 transition-all cursor-pointer group"
  >
    <div className="flex items-center justify-between mb-4">
      <div className="p-2 bg-slate-900 rounded-lg group-hover:bg-slate-700 transition-colors">
        {lesson.icon}
      </div>
      <span className="text-xs font-semibold px-2 py-1 rounded bg-slate-700 text-gray-300">
        {lesson.level}
      </span>
    </div>
    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-green-400 transition-colors">{lesson.title}</h3>
    <p className="text-gray-400 text-sm line-clamp-2">{lesson.description}</p>
  </div>
);

const CodeEditor = ({ code, onRun }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-lg overflow-hidden border border-slate-700 bg-slate-900 mt-6 shadow-2xl">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
        <div className="flex space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
          <span className="ml-2 text-xs text-gray-400 font-mono">Code.gs</span>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={handleCopy}
            className="flex items-center space-x-1 px-2 py-1 hover:bg-slate-700 rounded text-xs text-gray-300 transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? '已複製' : '複製'}</span>
          </button>
        </div>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="font-mono text-sm text-gray-300 leading-relaxed">
          <code>{code}</code>
        </pre>
      </div>
      <div className="bg-slate-800 px-4 py-3 border-t border-slate-700 flex justify-end">
        <button 
          onClick={onRun}
          className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>模擬執行</span>
        </button>
      </div>
    </div>
  );
};

const LessonDetail = ({ lesson, onBack }) => {
  const [output, setOutput] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  const runSimulation = () => {
    setIsRunning(true);
    setOutput(null);
    
    // Simulate delay
    setTimeout(() => {
      setIsRunning(false);
      setOutput({
        success: true,
        logs: [
          `[${new Date().toLocaleTimeString()}] 執行開始`,
          `[${new Date().toLocaleTimeString()}] 資訊: 模擬執行成功！`,
          `[${new Date().toLocaleTimeString()}] 執行完畢`
        ]
      });
    }, 1500);
  };

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      <button 
        onClick={onBack}
        className="mb-6 flex items-center text-gray-400 hover:text-green-400 transition-colors"
      >
        <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
        返回課程列表
      </button>

      <div className="flex items-center mb-6">
        <div className="p-3 bg-slate-800 rounded-xl mr-4 border border-slate-700">
           {lesson.icon}
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white">{lesson.title}</h2>
          <p className="text-green-400 mt-1 flex items-center">
            <BookOpen className="w-4 h-4 mr-2" />
            {lesson.level} 課程
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 prose prose-invert max-w-none">
             <div className="whitespace-pre-line text-gray-300 leading-relaxed">
                {lesson.content}
             </div>
          </div>
          
          <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
             <h4 className="text-blue-400 font-bold mb-2 text-sm flex items-center">
                <Zap className="w-4 h-4 mr-2" />
                小提示
             </h4>
             <p className="text-blue-200 text-sm">{lesson.explanation}</p>
          </div>
        </div>

        {/* Right: Code & Output */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <CodeEditor code={lesson.code} onRun={runSimulation} />

            {/* Console Output Simulation */}
            <div className="mt-4 bg-black rounded-lg border border-slate-800 p-4 font-mono text-xs min-h-[150px]">
              <div className="text-gray-500 border-b border-gray-800 pb-2 mb-2">執行紀錄 (Execution Log)</div>
              
              {isRunning && (
                 <div className="flex items-center text-yellow-500 space-x-2">
                    <div className="animate-spin h-3 w-3 border-2 border-yellow-500 border-t-transparent rounded-full"></div>
                    <span>執行中...</span>
                 </div>
              )}

              {output && (
                <div className="space-y-1 animate-slide-up">
                  {output.logs.map((log, idx) => (
                    <div key={idx} className={idx === 1 ? "text-green-400" : "text-gray-400"}>
                      {log}
                    </div>
                  ))}
                </div>
              )}
              
              {!isRunning && !output && (
                <div className="text-gray-600 italic">等待執行...</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Resources = () => (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-white mb-8">常用資源與 Cheat Sheet</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Resource Card 1 */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
             <FileSpreadsheet className="w-5 h-5 text-green-500 mr-2" />
             SpreadsheetApp 常用語法
          </h3>
          <ul className="space-y-3 text-gray-300 text-sm font-mono">
            <li className="flex justify-between border-b border-slate-700 pb-2">
              <span>getActive()</span>
              <span className="text-gray-500">取得當前檔案</span>
            </li>
            <li className="flex justify-between border-b border-slate-700 pb-2">
              <span>getActiveSheet()</span>
              <span className="text-gray-500">取得當前分頁</span>
            </li>
            <li className="flex justify-between border-b border-slate-700 pb-2">
              <span>getRange("A1")</span>
              <span className="text-gray-500">取得儲存格</span>
            </li>
            <li className="flex justify-between border-b border-slate-700 pb-2">
              <span>getValue() / setValue()</span>
              <span className="text-gray-500">讀/寫 單一值</span>
            </li>
            <li className="flex justify-between">
              <span>getValues() / setValues()</span>
              <span className="text-gray-500">讀/寫 二維陣列</span>
            </li>
          </ul>
        </div>

        {/* Resource Card 2 */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
             <Terminal className="w-5 h-5 text-blue-500 mr-2" />
             JavaScript 常用於 GAS
          </h3>
           <ul className="space-y-3 text-gray-300 text-sm font-mono">
            <li className="flex justify-between border-b border-slate-700 pb-2">
              <span>Logger.log(data)</span>
              <span className="text-gray-500">除錯紀錄</span>
            </li>
            <li className="flex justify-between border-b border-slate-700 pb-2">
              <span>map() / filter()</span>
              <span className="text-gray-500">處理陣列資料</span>
            </li>
            <li className="flex justify-between border-b border-slate-700 pb-2">
              <span>new Date()</span>
              <span className="text-gray-500">時間處理</span>
            </li>
            <li className="flex justify-between">
              <span>JSON.parse()</span>
              <span className="text-gray-500">解析 API 回傳</span>
            </li>
          </ul>
        </div>

        {/* Resource Card 3 */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 md:col-span-2">
           <h3 className="text-xl font-bold text-white mb-4">外部學習連結</h3>
           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <a href="#" className="flex items-center justify-center p-4 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors group">
                 <span className="text-gray-200 group-hover:text-white font-medium">Google 官方文件</span>
                 <ExternalLink className="w-4 h-4 ml-2 text-gray-400" />
              </a>
              <a href="#" className="flex items-center justify-center p-4 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors group">
                 <span className="text-gray-200 group-hover:text-white font-medium">Stack Overflow (GAS)</span>
                 <ExternalLink className="w-4 h-4 ml-2 text-gray-400" />
              </a>
              <a href="#" className="flex items-center justify-center p-4 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors group">
                 <span className="text-gray-200 group-hover:text-white font-medium">GAS 開發者社群</span>
                 <ExternalLink className="w-4 h-4 ml-2 text-gray-400" />
              </a>
           </div>
        </div>
      </div>
    </div>
);

// --- 主程式 App ---

export default function App() {
  const [activeView, setActiveView] = useState('home'); // home, curriculum, resources, lesson
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigateToLesson = (lesson) => {
    setSelectedLessonId(lesson.id);
    setActiveView('lesson');
    window.scrollTo(0,0);
  };

  const renderContent = () => {
    switch (activeView) {
      case 'home':
        return (
          <>
            <Hero onStart={() => setActiveView('curriculum')} />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 bg-slate-900">
              <h2 className="text-3xl font-bold text-white mb-8 text-center">為什麼選擇 GAS?</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center p-6">
                   <div className="w-16 h-16 bg-green-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Clock className="w-8 h-8 text-green-400" />
                   </div>
                   <h3 className="text-xl font-bold text-white mb-2">節省時間</h3>
                   <p className="text-gray-400">將重複性的複製貼上工作自動化，每天省下數小時。</p>
                </div>
                <div className="text-center p-6">
                   <div className="w-16 h-16 bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Zap className="w-8 h-8 text-blue-400" />
                   </div>
                   <h3 className="text-xl font-bold text-white mb-2">無縫整合</h3>
                   <p className="text-gray-400">原生整合 Google 全家桶，不需要處理複雜的 API 驗證。</p>
                </div>
                <div className="text-center p-6">
                   <div className="w-16 h-16 bg-purple-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Terminal className="w-8 h-8 text-purple-400" />
                   </div>
                   <h3 className="text-xl font-bold text-white mb-2">免費雲端執行</h3>
                   <p className="text-gray-400">不需要租用伺服器，Google 伺服器幫你跑程式碼。</p>
                </div>
              </div>
            </div>
          </>
        );
      
      case 'curriculum':
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
            <div className="text-center mb-12">
               <h2 className="text-3xl font-bold text-white mb-4">核心課程</h2>
               <p className="text-gray-400">循序漸進，從基礎語法到實際應用</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {CURRICULUM.map(lesson => (
                <LessonCard 
                  key={lesson.id} 
                  lesson={lesson} 
                  onClick={navigateToLesson} 
                />
              ))}
            </div>
          </div>
        );

      case 'lesson':
        const lesson = CURRICULUM.find(l => l.id === selectedLessonId);
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
            {lesson && <LessonDetail lesson={lesson} onBack={() => setActiveView('curriculum')} />}
          </div>
        );

      case 'resources':
         return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
               <Resources />
            </div>
         );

      default:
        return <Hero onStart={() => setActiveView('curriculum')} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-gray-100 font-sans selection:bg-green-500 selection:text-white">
      <Header 
        setView={setActiveView} 
        activeView={activeView}
        isMenuOpen={isMenuOpen}
        toggleMenu={() => setIsMenuOpen(!isMenuOpen)}
      />
      
      {renderContent()}

      <footer className="bg-slate-950 border-t border-slate-900 mt-auto py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm">
            © 2024 GAS Core Lab. Designed for Google Apps Script Learners.
          </p>
          <div className="flex justify-center space-x-6 mt-4">
             <Github className="w-5 h-5 text-gray-600 hover:text-white cursor-pointer" />
          </div>
        </div>
      </footer>
    </div>
  );
}