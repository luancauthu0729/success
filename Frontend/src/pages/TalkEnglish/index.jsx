import React, { useState, useEffect, useRef } from 'react';
import { Mic, StopCircle, Volume2, AlertTriangle, MessageSquare, Info, Loader2, Settings2, RotateCcw, Languages, ChevronDown, ChevronUp, X, Zap, ZapOff, Play, Pause, Maximize2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import './css.css'; // Đảm bảo tệp này tồn tại và có các style cần thiết (ví dụ: .processing-animation, .mic-listening-animation)

// Thiết lập SpeechRecognition
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;
if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false; // true sẽ tự động lắng nghe lại, false dừng sau kết quả cuối cùng hoặc timeout
  recognition.interimResults = true;
  recognition.lang = 'en-US'; // Ngôn ngữ mặc định cho nhận dạng
} else {
  console.warn("Speech Recognition API không được hỗ trợ trong trình duyệt này.");
}

// Thiết lập SpeechSynthesis
const synth = window.speechSynthesis;
let voices = [];
const getVoices = () => {
  voices = synth.getVoices().filter(voice => voice.lang.startsWith('en')); // Lọc giọng nói tiếng Anh
};
if (synth.onvoiceschanged !== undefined) {
  synth.onvoiceschanged = getVoices;
}
getVoices(); // Lấy giọng nói lần đầu

const initialTopics = [
  "your favorite holiday.", "your hobbies and why you enjoy them.", "your dream job.",
  "a book you recently read.", "your plans for the weekend.", "your hometown."
];

const TalkEnglish = () => {
  const [currentTopic, setCurrentTopic] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Cho việc tải phản hồi AI
  const [isProcessingSpeech, setIsProcessingSpeech] = useState(false); // Sau khi người dùng dừng nói, trước khi AI phản hồi
  const [error, setError] = useState('');
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [apiKey, setApiKey] = useState('AIzaSyDVhzQ8_8Mp2XPkiVWnTOohefiSVElavEo'); // API key mặc định của bạn
  const [conversation, setConversation] = useState([]);
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [isConversationStarted, setIsConversationStarted] = useState(false);
  const [currentSpokenText, setCurrentSpokenText] = useState(''); // Hiển thị văn bản được nói trong thời gian thực
  const [isMaximized, setIsMaximized] = useState(false); // Cho chế độ toàn màn hình tiềm năng

  const conversationEndRef = useRef(null);
  const currentUtteranceRef = useRef(null);
  const recognitionTimeoutRef = useRef(null);
  const hasProcessedFinalTranscript = useRef(false); // Ref để tránh xử lý kép tin nhắn

  useEffect(() => {
    if (voices.length > 0 && !selectedVoiceURI) {
        const defaultVoice = voices.find(voice => voice.name.includes('Google') && voice.lang === 'en-US') || voices.find(voice => voice.lang === 'en-US') || voices[0];
        if (defaultVoice) setSelectedVoiceURI(defaultVoice.voiceURI);
    }
  }, [voices, selectedVoiceURI]); // Thêm 'voices' vào dependencies

  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation]);

  useEffect(() => {
    if (!SpeechRecognition) {
      setError("Trình duyệt của bạn không hỗ trợ API Nhận dạng Giọng nói. Vui lòng thử sử dụng Google Chrome hoặc Edge.");
      return;
    }

    recognition.onresult = (event) => {
      clearTimeout(recognitionTimeoutRef.current);
      let interimTranscript = '';
      let finalTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcriptPart + ' ';
        } else {
          interimTranscript += transcriptPart;
        }
      }
      
      const currentOrFinalText = interimTranscript || finalTranscript;
      setCurrentSpokenText(currentOrFinalText);

      if (finalTranscript.trim()) {
        const completeFinalTranscript = finalTranscript.trim();
        
        if (!hasProcessedFinalTranscript.current) { // Kiểm tra cờ trước khi xử lý
            hasProcessedFinalTranscript.current = true; 

            addUserMessageToConversation(completeFinalTranscript);
            getAIResponse(completeFinalTranscript);
            
            // Xóa và cập nhật trạng thái sau khi đã chắc chắn xử lý
            // setCurrentSpokenText(''); // Sẽ được xóa trong onend hoặc khi bắt đầu ghi âm mới
            // setIsRecording(false); // Sẽ được cập nhật khi onend hoặc stopRecording()
            setIsProcessingSpeech(true); 
        }
      } else {
        // Chỉ có kết quả tạm thời, đảm bảo cờ là false
        // hasProcessedFinalTranscript.current = false; // Không cần thiết ở đây nếu onend luôn reset
        recognitionTimeoutRef.current = setTimeout(() => {
          if (isRecording && currentSpokenText.trim() && !hasProcessedFinalTranscript.current) {
            recognition.stop(); 
          } else if (isRecording && !currentSpokenText.trim()) { // Nếu ghi âm mà không có gì
            recognition.stop(); // Dừng để onend có thể xử lý (hoặc không làm gì nếu không có text)
            // Không nên tự thêm tin nhắn "không nghe rõ" ở đây, để onend quyết định
          }
        }, 2000); // Tăng thời gian chờ một chút
      }
    };

    recognition.onerror = (event) => {
      clearTimeout(recognitionTimeoutRef.current);
      console.error("Speech recognition error:", event.error);
      let errorMessage = "Lỗi nhận dạng giọng nói. ";
      if (event.error === 'no-speech') {
        errorMessage += "Không phát hiện thấy giọng nói. Vui lòng nói rõ hơn.";
        // Không thêm tin nhắn AI tự động ở đây, để onend xử lý
      } else if (event.error === 'audio-capture') errorMessage += "Không thể thu âm. Vui lòng kiểm tra microphone.";
      else if (event.error === 'not-allowed') errorMessage += "Quyền truy cập microphone bị từ chối. Vui lòng cấp quyền.";
      else if (event.error === 'aborted') errorMessage += "Quá trình nhận dạng đã bị hủy."; // Lỗi thường gặp khi stop() nhanh
      else errorMessage += `Lỗi không xác định: ${event.error}. Vui lòng thử lại.`;
      
      setError(errorMessage);
      setIsLoading(false); 
      setIsRecording(false); // Đảm bảo dừng ghi âm
      setIsProcessingSpeech(false); 
      setCurrentSpokenText('');
      hasProcessedFinalTranscript.current = false; // Reset cờ khi có lỗi
    };

    recognition.onend = () => {
      clearTimeout(recognitionTimeoutRef.current);
      
      const localIsRecordingOnDefine = isRecording; // isRecording từ closure khi onend được định nghĩa
      const localCurrentSpokenTextOnDefine = currentSpokenText; // currentSpokenText từ closure

      const wasProcessedByOnResult = hasProcessedFinalTranscript.current;
      hasProcessedFinalTranscript.current = false; // Reset cờ cho lần nhận dạng tiếp theo

      // Cập nhật trạng thái React (nếu recognition tự dừng)
      if (localIsRecordingOnDefine) {
          setIsRecording(false);
      }
      setCurrentSpokenText(''); // Xóa văn bản đang hiển thị

      if (!wasProcessedByOnResult && localCurrentSpokenTextOnDefine.trim()) {
        // Chỉ xử lý nếu onresult chưa xử lý và có văn bản
        // Điều này áp dụng cho cả việc tự dừng (localIsRecordingOnDefine=true)
        // và dừng thủ công (localIsRecordingOnDefine=false, vì stopRecording set isRecording=false trước khi stop())
        addUserMessageToConversation(localCurrentSpokenTextOnDefine.trim());
        getAIResponse(localCurrentSpokenTextOnDefine.trim());
        setIsProcessingSpeech(true);
      } else if (!localCurrentSpokenTextOnDefine.trim() && localIsRecordingOnDefine && !wasProcessedByOnResult) {
        // Tự dừng, không có văn bản, chưa xử lý -> có thể là không nói gì
        addMessageToConversation('ai', "I didn't hear anything clearly. Could you try speaking again?", { isSpoken: false });
        speak("I didn't hear anything clearly. Could you try speaking again?");
        setIsProcessingSpeech(false);
      } else {
         // Đã được xử lý bởi onresult, hoặc không có văn bản khi dừng thủ công
         // Hoặc không có gì để xử lý
         if (!wasProcessedByOnResult && !localCurrentSpokenTextOnDefine.trim()) {
            setIsProcessingSpeech(false); // Không có gì, không xử lý
         }
         // Nếu wasProcessedByOnResult là true, getAIResponse đang chạy.
      }
    };
  }, [isRecording, currentSpokenText, conversation, apiKey]);


  const addUserMessageToConversation = (text) => {
    setConversation(prev => [...prev, { id: Date.now() + Math.random(), speaker: 'user', text }]);
  };

  const addMessageToConversation = (speaker, text, additionalProps = {}) => {
     setConversation(prev => [...prev, {
         id: Date.now() + Math.random(),
         speaker,
         text,
         isSpoken: speaker === 'ai' ? false : undefined,
         vietnameseTranslation: '',
         showVietnameseTranslation: false,
         isTranslating: false,
         translationError: '',
         ...additionalProps
     }]);
  };

  const startNewConversationTopic = () => {
    if (isLoading || isAISpeaking || isProcessingSpeech) return; // Tránh bắt đầu nếu đang có tác vụ
    if (initialTopics.length === 0) {
        setError("Không có chủ đề nào để bắt đầu."); return;
    }
    const randomIndex = Math.floor(Math.random() * initialTopics.length);
    const topic = initialTopics[randomIndex];
    setCurrentTopic(topic);
    const firstAIMessage = `Okay, let's talk about ${topic}. What are your thoughts?`;
    addMessageToConversation('ai', firstAIMessage);
    speak(firstAIMessage);
    setIsConversationStarted(true); setError('');
    setShowSettingsModal(false); setShowInstructionsModal(false);
  };
  
  const handleMainActionClick = () => {
    if (!isConversationStarted) {
        startNewConversationTopic();
        return;
    }
    if (isRecording) {
      stopRecording();
    } else {
      // Chỉ bắt đầu ghi âm nếu không có tác vụ khác đang chạy (AI nói, xử lý, tải)
      if (!isAISpeaking && !isLoading && !isProcessingSpeech) {
        startRecording();
      }
    }
  };

  const resetConversation = () => {
    synth.cancel(); // Dừng AI nói
    if (recognition && isRecording) {
        try { 
            hasProcessedFinalTranscript.current = true; // Đánh dấu để onend không xử lý lại khi abort
            recognition.abort(); 
        } catch(e) { console.warn("Recognition abort error on reset:", e); }
    }
    setIsRecording(false); setIsLoading(false); setIsAISpeaking(false); setIsProcessingSpeech(false);
    setConversation([]); setCurrentTopic(''); setError(''); setCurrentSpokenText('');
    setIsConversationStarted(false);
    setShowInstructionsModal(false); setShowSettingsModal(false);
    hasProcessedFinalTranscript.current = false; // Reset cờ
  };

  const speak = (text, onEndCallback) => {
    if (!synth || !text) return;
    if (synth.speaking) synth.cancel(); // Hủy lần nói trước nếu có
    
    const utterance = new SpeechSynthesisUtterance(text);
    currentUtteranceRef.current = utterance;
    const voice = voices.find(v => v.voiceURI === selectedVoiceURI);
    if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang; // Sử dụng ngôn ngữ của giọng nói đã chọn
    } else if (voices.length > 0) {
        const enVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
        utterance.voice = enVoice;
        utterance.lang = enVoice.lang;
    } else {
        utterance.lang = 'en-US'; // Mặc định nếu không có giọng nào
    }
    
    utterance.pitch = 1; utterance.rate = 1; // Tốc độ và cao độ mặc định
    
    utterance.onstart = () => {
        setIsAISpeaking(true); 
        setIsLoading(false); // Không còn tải nữa vì AI bắt đầu nói
        setIsProcessingSpeech(false); // Không còn xử lý giọng nói nữa
    };
    utterance.onend = () => {
      setIsAISpeaking(false);
      setConversation(prev => prev.map(msg =>
        (msg.text && msg.text.split('---')[0].trim() === text.split('---')[0].trim() && msg.speaker === 'ai' && !msg.isSpoken)
          ? {...msg, isSpoken: true} : msg
      ));
      if (onEndCallback) onEndCallback();
    };
    utterance.onerror = (event) => {
      console.error("SpeechSynthesis Error:", event);
      setError(`Lỗi phát âm thanh: ${event.error}. Hãy thử chọn giọng nói khác trong Cài đặt.`);
      setIsAISpeaking(false); setIsLoading(false); setIsProcessingSpeech(false);
      setConversation(prev => prev.map(msg =>
        (msg.text && msg.text.split('---')[0].trim() === text.split('---')[0].trim() && msg.speaker === 'ai')
          ? {...msg, isSpoken: true, errorSpeaking: true} : msg
      ));
    };
    synth.speak(utterance);
  };

  const startRecording = async () => {
    if (!SpeechRecognition) { setError("API Nhận dạng Giọng nói không được hỗ trợ."); return; }
    if (isAISpeaking) synth.cancel(); // Dừng AI nói nếu người dùng bắt đầu ghi âm

    setError(''); 
    setCurrentSpokenText(''); // Xóa văn bản tạm thời trước đó
    hasProcessedFinalTranscript.current = false; // Reset cờ cho lượt ghi âm mới
    
    setIsAISpeaking(false); setIsLoading(false); setIsProcessingSpeech(false);
    setIsRecording(true);
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true }); // Yêu cầu quyền microphone
      // Ngôn ngữ nhận dạng dựa trên giọng nói AI đã chọn, hoặc mặc định là en-US
      const selectedLang = selectedVoiceURI ? voices.find(v=>v.voiceURI === selectedVoiceURI)?.lang || 'en-US' : 'en-US';
      recognition.lang = selectedLang; 
      recognition.start();
    } catch (err) {
      console.error("Lỗi truy cập microphone:", err);
      setError(err.name === "NotAllowedError" ? "Vui lòng cấp quyền sử dụng microphone trong cài đặt trình duyệt." : "Lỗi microphone không xác định.");
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    clearTimeout(recognitionTimeoutRef.current);
    if (recognition && isRecording) { // isRecording ở đây là React state
      // Đặt isRecording thành false TRƯỚC KHI gọi recognition.stop()
      // để useEffect có cơ hội cập nhật onend handler với closure isRecording=false.
      // Điều này giúp onend biết nó được kích hoạt do dừng thủ công.
      setIsRecording(false); 
      recognition.stop(); // Điều này sẽ kích hoạt onend

      // Logic xử lý isProcessingSpeech đã được chuyển vào onend hoặc onresult.
      // Nếu có văn bản tạm thời và onresult chưa xử lý, onend sẽ xử lý.
      // Nếu không, onend sẽ không làm gì hoặc đặt isProcessingSpeech = false.
    } else {
      // Đảm bảo trạng thái nếu không đang ghi âm
      if (isRecording) setIsRecording(false); // Cập nhật nếu React state chưa đồng bộ
      // setIsProcessingSpeech(false); // onend sẽ xử lý việc này
    }
  };

  const getAIResponse = async (userUtterance) => {
    setIsLoading(true); setIsProcessingSpeech(false); setError('');
    const systemPrompt = `You are 'Công AI', an AI English conversation partner. Be concise (1-2 sentences usually), friendly, and natural. If the user makes English mistakes, first respond conversationally in English. Then, on a new line, add "---" followed by corrections in Vietnamese: **Bạn nói:** "[User's phrase]" | **Lỗi:** [explanation] | **Đúng:** "[Corrected phrase]". Keep the Vietnamese part brief. Focus on common mistakes. If no clear mistake, just provide the English response.`;

    const historyForAPI = conversation
      .filter(msg => msg.speaker === 'user' || (msg.speaker === 'ai' && !msg.text.toLowerCase().includes("didn't hear anything")))
      .slice(-6) // Giữ lịch sử ngắn hơn cho ngữ cảnh giọng nói
      .map(turn => ({ role: turn.speaker === 'user' ? 'user' : 'model', parts: [{ text: turn.text.split('---')[0].trim() }] }));

    const contents = [{ role: "user", parts: [{text: systemPrompt }]}, { role: "model", parts: [{text: "Okay, I'm Alex! Let's chat."}]}];
    historyForAPI.forEach(turn => contents.push(turn));
    // Đảm bảo lượt nói hiện tại của người dùng được thêm vào nếu chưa có (trường hợp này ít xảy ra vì addUserMessageToConversation đã gọi trước)
    if (contents[contents.length -1].role !== 'user' || contents[contents.length -1].parts[0].text !== userUtterance) {
        contents.push({ role: "user", parts: [{ text: userUtterance }] });
    }


    const payload = { contents };
    const currentApiKey = apiKey || "";
    if (!currentApiKey) {
        setError("API Key bị thiếu. Vui lòng nhập vào trong Cài đặt.");
        setIsLoading(false); setShowSettingsModal(true);
        addMessageToConversation('ai', "Tôi cần API Key để hoạt động. Vui lòng thêm một cái trong Cài đặt.");
        return;
    }
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${currentApiKey}`;

    try {
      const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!response.ok) {
        const errorData = await response.json();
        let errorMsg = `Lỗi API: ${response.status}. ${errorData?.error?.message || 'Không rõ lỗi.'}`;
        if (errorMsg.includes("API_KEY_INVALID") || response.status === 400 && errorData?.error?.message.toLowerCase().includes('api key not valid')) {
            errorMsg = "API Key không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra trong Cài đặt.";
        } else if (response.status === 429) {
            errorMsg = "Đã đạt giới hạn yêu cầu API. Vui lòng thử lại sau.";
        }
        setError(errorMsg); 
        addMessageToConversation('ai', "Xin lỗi, đã có lỗi xảy ra với AI. " + errorMsg);
        setIsLoading(false); // Quan trọng: dừng loading khi có lỗi
        return;
      }
      const result = await response.json();
      if (result.candidates && result.candidates[0]?.content?.parts?.[0]?.text) {
        const aiFullText = result.candidates[0].content.parts[0].text;
        addMessageToConversation('ai', aiFullText);
        speak(aiFullText.split('---')[0].trim()); // Chỉ đọc phần tiếng Anh
      } else {
        const noResponseMsg = "Không nhận được phản hồi hợp lệ từ AI.";
        setError(noResponseMsg); 
        addMessageToConversation('ai', "Tôi không chắc phải nói gì về điều đó.");
      }
    } catch (err) {
      const connErrorMsg = `Lỗi kết nối: ${err.message}. Vui lòng kiểm tra mạng của bạn.`;
      setError(connErrorMsg); 
      addMessageToConversation('ai', "Tôi đang gặp sự cố kết nối.");
    } finally { 
        setIsLoading(false); // Luôn dừng loading sau khi hoàn tất hoặc lỗi
    }
  };
  
  const translateTextToVietnamese = async (messageId, textToTranslate) => {
    if (!textToTranslate) return;

    setConversation(prev => prev.map(msg =>
      msg.id === messageId ? { ...msg, isTranslating: true, translationError: '' } : msg
    ));

    const currentApiKey = apiKey || "";
    if (!currentApiKey) {
      const errorMsg = 'API Key bị thiếu để dịch.';
      setConversation(prev => prev.map(msg =>
        msg.id === messageId ? { ...msg, isTranslating: false, translationError: errorMsg } : msg
      ));
      setError("API Key bị thiếu. Vui lòng nhập vào trong Cài đặt.");
      setShowSettingsModal(true);
      return;
    }

    const translatePrompt = `Translate the following English text to Vietnamese. Respond ONLY with the Vietnamese translation, nothing else, no explanations, no prefixes like "Vietnamese translation:", just the translated text itself:\n\n"${textToTranslate}"`;
    const payload = {
      contents: [{ role: "user", parts: [{ text: translatePrompt }] }],
      generationConfig: { // Cấu hình để dịch chính xác hơn
        temperature: 0.2, 
        // maxOutputTokens: 2048, // Giới hạn token nếu cần
      }
    };
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${currentApiKey}`;

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        let apiErrorMsg = `Lỗi API dịch ${response.status}`;
        if (errorData?.error?.message) {
            apiErrorMsg += `: ${errorData.error.message.substring(0, 100)}`; // Giới hạn độ dài thông báo lỗi
        }
        console.error("Lỗi API Dịch:", apiErrorMsg, errorData);
        setConversation(prev => prev.map(msg =>
          msg.id === messageId ? { ...msg, isTranslating: false, translationError: apiErrorMsg } : msg
        ));
        return;
      }

      const result = await response.json();
      if (result.candidates && result.candidates[0]?.content?.parts?.[0]?.text) {
        const translatedText = result.candidates[0].content.parts[0].text.trim();
        setConversation(prev => prev.map(msg =>
          msg.id === messageId ? { ...msg, vietnameseTranslation: translatedText, isTranslating: false } : msg
        ));
      } else {
        const noTransMsg = 'Không nhận được bản dịch hợp lệ từ AI.';
        console.error("Lỗi Dịch: Không có bản dịch hợp lệ trong phản hồi API.", result);
        setConversation(prev => prev.map(msg =>
          msg.id === messageId ? { ...msg, isTranslating: false, translationError: noTransMsg } : msg
        ));
      }
    } catch (err) {
      console.error("Lỗi Fetch Dịch:", err);
      const connErrorMsg = `Lỗi kết nối khi dịch: ${err.message.substring(0,100)}`;
      setConversation(prev => prev.map(msg =>
        msg.id === messageId ? { ...msg, isTranslating: false, translationError: connErrorMsg } : msg
      ));
    }
  };

  const toggleVietnameseTranslation = (messageId, englishText) => {
    const message = conversation.find(msg => msg.id === messageId);
    if (!message) return;

    if (!message.showVietnameseTranslation && !message.vietnameseTranslation && !message.isTranslating && !message.translationError) {
      translateTextToVietnamese(messageId, englishText);
    }

    setConversation(prevConvo => prevConvo.map(msg =>
        msg.id === messageId ? { ...msg, showVietnameseTranslation: !msg.showVietnameseTranslation } : msg
    ));
  };


  const handleApiKeyChange = (event) => setApiKey(event.target.value);
  const handleVoiceChange = (event) => {
      setSelectedVoiceURI(event.target.value);
      // Tùy chọn: Cập nhật ngôn ngữ nhận dạng nếu giọng nói thay đổi
      const voice = voices.find(v => v.voiceURI === event.target.value);
      if (voice && recognition) {
          recognition.lang = voice.lang;
      }
  };
  const togglePlayPauseSpeech = () => {
    if (synth.speaking && !synth.paused) synth.pause();
    else if (synth.paused) synth.resume();
  };
  const replayLastAIMessage = () => {
    if (isAISpeaking || synth.speaking) return; // Không phát lại nếu AI đang nói
    const lastAIMsg = [...conversation].reverse().find(msg => msg.speaker === 'ai' && msg.text.split('---')[0].trim());
    if (lastAIMsg?.text) speak(lastAIMsg.text.split('---')[0].trim());
  };

  if (!SpeechRecognition && !error) { // Chỉ hiển thị lỗi này nếu chưa có lỗi nào khác được đặt
    return (
      <div className="app-container voice-ai-mode browser-error-page">
        <AlertTriangle size={64} className="error-icon-main" />
        <h1>Trình duyệt không được hỗ trợ</h1>
        <p>Chức năng nhận dạng giọng nói không khả dụng trong trình duyệt của bạn. Vui lòng sử dụng Google Chrome hoặc Microsoft Edge mới nhất.</p>
      </div>
    );
  }

  let micIcon = <Mic size={32} />;
  let micText = "Chạm để nói"; 
  const canStartRecording = !isAISpeaking && !isLoading && !isProcessingSpeech;

  if (!isConversationStarted) {
    micText = "Bắt đầu trò chuyện";
    micIcon = <Play size={32} />;
  } else if (isRecording) {
    micText = "Đang nghe...";
    micIcon = <Zap size={32} className="mic-listening-animation"/>;
  } else if (isProcessingSpeech || isLoading) {
    micText = "Đang xử lý...";
    micIcon = <Loader2 size={32} className="processing-animation"/>;
  } else if (isAISpeaking) {
    micText = "AI đang nói";
    micIcon = <ZapOff size={32} />; // Hoặc một biểu tượng khác phù hợp
  }


  return (
    <div className={`app-container voice-ai-mode ${isMaximized ? 'maximized' : ''}`}>
      <header className="app-header-voice">
        <div className="header-left">
            <MessageSquare size={24} />
            <span>AI English Chat</span>
        </div>
        <div className="header-right">
            <button onClick={resetConversation} title="Bắt đầu lại cuộc trò chuyện" className="header-icon-button">
                <RotateCcw size={20} />
            </button>
            <button onClick={() => setShowSettingsModal(true)} title="Cài đặt" className="header-icon-button">
                <Settings2 size={20} />
            </button>
            <button onClick={() => setShowInstructionsModal(true)} title="Hướng dẫn" className="header-icon-button">
                <Info size={20} />
            </button>
        </div>
      </header>

      <main className="conversation-wrapper-voice">
        <div className="conversation-area-voice">
          {!isConversationStarted && conversation.length === 0 && (
            <div className="voice-ai-placeholder">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="voice-ai-central-icon">
                <path d="M12 14C13.6569 14 15 12.6569 15 11V5C15 3.34315 13.6569 2 12 2C10.3431 2 9 3.34315 9 5V11C9 12.6569 10.3431 14 12 14ZM12 16.25C10.1924 16.25 8.75 17.8173 8.75 19.5V22H15.25V19.5C15.25 17.8173 13.8076 16.25 12 16.25Z" />
                <path d="M19.25 11H21C21 15.4183 17.4183 19 13 19V20.75C18.3904 20.75 22.75 16.3904 22.75 11H20.75C20.75 15.2802 17.2802 18.75 13 18.75C8.71979 18.75 5.25 15.2802 5.25 11H3C3 16.3904 7.35964 20.75 12.75 20.75V19C8.58172 19 5 15.4183 5 11H6.75C6.75 14.4091 9.59086 17.25 13 17.25C16.4091 17.25 19.25 14.4091 19.25 11Z" />
              </svg>
              <p>Chạm vào nút bên dưới để bắt đầu luyện nói tiếng Anh!</p>
            </div>
          )}
          {conversation.map((msg) => {
            const aiTextParts = msg.speaker === 'ai' ? msg.text.split('---') : [''];
            const englishPartOfAIMessage = aiTextParts[0].trim();
            const correctionPartOfAIMessage = aiTextParts.length > 1 ? aiTextParts.slice(1).join('---').trim() : '';
            return (
            <div key={msg.id} className={`message-row-voice ${msg.speaker === 'user' ? 'user-message-row-voice' : 'ai-message-row-voice'}`}>
              <div className={`message-bubble-voice ${msg.speaker === 'user' ? 'user-bubble-voice' : 'ai-bubble-voice'}`}>
                <div className="message-speaker-info-voice">
                    <span className="speaker-name-voice">{msg.speaker === 'user' ? 'Bạn' : 'Công (AI)'}</span>
                </div>
                <div className="message-text-voice">
                    <ReactMarkdown>{msg.speaker === 'user' ? msg.text : englishPartOfAIMessage}</ReactMarkdown>
                </div>
                {msg.speaker === 'ai' && correctionPartOfAIMessage && (
                    <div className="message-text-voice correction-feedback-voice">
                        <ReactMarkdown>{correctionPartOfAIMessage}</ReactMarkdown>
                    </div>
                )}
                {msg.speaker === 'ai' && englishPartOfAIMessage && ( // Chỉ hiển thị nút dịch cho phần tiếng Anh của AI
                  <div className="translation-section-voice">
                    <button
                      onClick={() => toggleVietnameseTranslation(msg.id, englishPartOfAIMessage)}
                      className="translate-button-voice"
                      disabled={msg.isTranslating}
                      title={msg.isTranslating ? "Đang dịch..." : (msg.showVietnameseTranslation ? "Ẩn bản dịch" : "Dịch sang tiếng Việt")}
                    >
                      {msg.isTranslating ? (
                        <Loader2 size={14} className="processing-animation" />
                      ) : (
                        <Languages size={14} />
                      )}
                      <span style={{ marginLeft: '5px' }}>
                        {msg.isTranslating ? "Đang dịch..." : (msg.showVietnameseTranslation ? "Ẩn bản dịch" : "Dịch sang tiếng Việt")}
                      </span>
                    </button>
                    {msg.showVietnameseTranslation && !msg.isTranslating && (
                      <div className="translation-text-container-voice">
                        {msg.translationError ? (
                          <span className="translation-error-text" style={{color: 'red'}}>{msg.translationError}</span>
                        ) : msg.vietnameseTranslation ? (
                          <ReactMarkdown>{msg.vietnameseTranslation}</ReactMarkdown>
                        ) : (
                          <span>Đang chờ dịch...</span> // Hiển thị khi chưa có bản dịch và không có lỗi
                        )}
                      </div>
                    )}
                    {msg.showVietnameseTranslation && msg.isTranslating && ( // Hiển thị loader nhỏ khi đang tải bản dịch
                        <div className="translation-text-container-voice" style={{marginTop: '5px', display: 'flex', alignItems: 'center'}}>
                            <Loader2 size={16} className="processing-animation" /> 
                            <span style={{marginLeft: '5px', fontSize: '0.9em'}}>Đang tải bản dịch...</span>
                        </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )})}
          <div ref={conversationEndRef} />
        </div>

        {currentSpokenText && isRecording && ( // Hiển thị văn bản đang được nói bởi người dùng
          <div className="realtime-spoken-text-display">{currentSpokenText}</div>
        )}
      </main>

      {error && <div className="error-toast-voice">{error} <button onClick={() => setError('')} className="close-toast-button">&times;</button></div>}

      <footer className="action-bar-voice">
        <div className="ai-controls-voice">
            <button onClick={togglePlayPauseSpeech} disabled={!isAISpeaking && !(synth.speaking && synth.paused)} title={synth.paused ? "Tiếp tục AI" : "Tạm dừng AI"} className="control-icon-button">
                {(synth.speaking && synth.paused) ? <Play size={20} /> : <Pause size={20} />}
            </button>
            <button onClick={replayLastAIMessage} disabled={isAISpeaking || synth.speaking || conversation.filter(m=>m.speaker==='ai' && m.text.split('---')[0].trim()).length === 0} title="Phát lại lời AI" className="control-icon-button">
                <Volume2 size={20} />
            </button>
        </div>
        <button
            onClick={handleMainActionClick}
            className={`mic-button-voice ${isRecording ? 'recording' : ''} ${(!isConversationStarted || !canStartRecording) && !isRecording ? 'disabled' : ''}`}
            disabled={(!isConversationStarted && (isLoading || isAISpeaking || isProcessingSpeech)) || (isConversationStarted && !canStartRecording && !isRecording) }
            title={micText}
        >
            {micIcon}
        </button>
        <div className="mic-label-voice">{micText}</div>
      </footer>

      {showSettingsModal && (
        <div className="modal-overlay-voice" onClick={() => setShowSettingsModal(false)}>
          <div className="modal-content-voice" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowSettingsModal(false)} className="modal-close-button-voice" title="Đóng"><X size={24}/></button>
            <h2>Cài đặt</h2>
            <div className="modal-section">
              <label htmlFor="apiKey">Khóa API Gemini:</label>
              <input type="password" id="apiKey" value={apiKey} onChange={handleApiKeyChange} placeholder="Nhập khóa API Gemini của bạn"/>
              <small>Khóa API được lưu trữ cục bộ trong trình duyệt của bạn.</small>
            </div>
            {voices.length > 0 && (
            <div className="modal-section">
              <label htmlFor="voiceSelect">Giọng nói AI (Tiếng Anh):</label>
              <select id="voiceSelect" value={selectedVoiceURI} onChange={handleVoiceChange}>
                {voices.map(voice => (<option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>))}
              </select>
            </div>
            )}
            <button onClick={() => {localStorage.setItem('geminiApiKey', apiKey); setShowSettingsModal(false);}} className="button-primary modal-save-button">Lưu & Đóng</button>
          </div>
        </div>
      )}

      {showInstructionsModal && (
        <div className="modal-overlay-voice" onClick={() => setShowInstructionsModal(false)}>
          <div className="modal-content-voice" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowInstructionsModal(false)} className="modal-close-button-voice" title="Đóng"><X size={24}/></button>
            <h2>Hướng dẫn sử dụng</h2>
            <ol>
                <li>Chạm vào nút <strong>"{isConversationStarted ? micText : 'Bắt đầu trò chuyện'}"</strong> để bắt đầu.</li>
                <li>Nói rõ ràng bằng tiếng Anh. Từ ngữ của bạn sẽ xuất hiện trên màn hình.</li>
                <li>Chạm lại vào nút (lúc này là biểu tượng dừng hoặc tương tự) khi bạn nói xong, hoặc đợi ứng dụng tự dừng.</li>
                <li>Nghe phản hồi của AI. Phần sửa lỗi (nếu có) và bản dịch (nếu yêu cầu) sẽ xuất hiện.</li>
                <li>Sử dụng biểu tượng <Settings2 size={16} style={{display: "inline", verticalAlign:"middle", marginRight:"2px"}}/> (Cài đặt) để nhập API key và chọn giọng nói.</li>
                <li>Chạm vào <RotateCcw size={16} style={{display: "inline", verticalAlign:"middle", marginRight:"2px"}}/> (Bắt đầu lại) để đặt lại và bắt đầu chủ đề mới.</li>
                <li>Sử dụng các nút <Pause size={16} style={{display: "inline", verticalAlign:"middle", marginRight:"2px"}}/> / <Play size={16} style={{display: "inline", verticalAlign:"middle", marginRight:"2px"}}/> để tạm dừng/tiếp tục lời nói của AI, và <Volume2 size={16} style={{display: "inline", verticalAlign:"middle", marginRight:"2px"}}/> để phát lại.</li>
            </ol>
            <p><strong>Lưu ý:</strong> Cần có kết nối internet và API Key hợp lệ của Google Gemini để ứng dụng hoạt động.</p>
          </div>
        </div>
      )}
    </div>
  );
};
export default TalkEnglish;