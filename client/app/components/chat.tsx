'use client'

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import * as React from 'react';
import { useUser } from '@clerk/nextjs'
interface Doc{
    pageContent?: string;
    metadata?: {
        loc?: {
            pageNumber?: number;
        };
        source?: string;
    };
}

interface IMessage{
    role: 'assistant' | 'user';
    content?: string;
    documents?: Doc[];
}
interface Props {
  collection: string   // ⭐ receive from parent
}

const ChatComponent: React.FC<Props> = ({ collection }) =>{
  const { user } = useUser()
    const [message, setMessage] = React.useState<string>('');
    const [messages, setMessages] = React.useState<IMessage[]>([]);
    const [loading, setLoading] = React.useState(false)
    const bottomRef = React.useRef<HTMLDivElement>(null);
    React.useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);
    React.useEffect(() => {
        setMessages([])
    }, [collection])
    const handleSendChatMessage = async()=>{
        setMessages((prev) => [...prev, { role : 'user', content: message}]);
        setLoading(true)
        try {
        const res = await fetch(
          `http://localhost:8000/chat?message=${encodeURIComponent(message)}&collection=${collection}`,{
    headers: {
      'x-user-id': user?.id || 'guest'
    }
  }
        );

        const data = await res.json();

        setMessages((prev) => [
            ...prev,
            { role: 'assistant', content: data?.message, documents: data?.docs }
        ]);

    } catch (err) {
        console.error(err);
        setMessages((prev) => [
            ...prev,
            { role: 'assistant', content: 'Something went wrong.' }
        ]);
    } finally {
        setLoading(false);   // ⭐ IMPORTANT
        setMessage('');     // optional: clear input
    }
    };
    return <div className="flex flex-col h-screen">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg,index)=> (
                <div
            key={index}
            className={`flex ${
              msg.role === 'user'? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`
                max-w-[70%] px-4 py-2 rounded-2xl shadow whitespace-pre-wrap
                ${
                  msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-black'
                }
              `}
            >
                {msg.content}

              {/* show sources if assistant */}
              {msg.role === 'assistant' && msg.documents && (
                <div className="text-xs mt-2 opacity-70">
                  {msg.documents.map((d, i) => (
                    <div key={i}>
                      Page {d.metadata?.loc?.pageNumber}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
            ))}
            {loading && (
          <div className="text-gray-400 text-sm">Thinking...</div>
        )}
        <div ref={bottomRef} />
        </div>
        <div className='border-t p-4 flex gap-3'>
            <Input value={message} onChange={e => setMessage(e.target.value)} placeholder='Type our Message Here' />
            <Button onClick={handleSendChatMessage} disabled = {!message.trim()}>Send</Button>
        </div>
    </div>
}

export default ChatComponent;