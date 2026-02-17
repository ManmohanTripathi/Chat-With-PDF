'use client'

import * as React from "react"
import Image from "next/image";
import ChatComponent from "./components/chat";
import FileUploadComponent  from "./components/file-upload";
export default function Home() {
  const [collection, setCollection] = React.useState<string>('')
  return (
    <div>
      <div className='min-h-screen w-screen flex'>
        <div className="w-[30vw] min-h-screen p-4 flex justify-center items-center">
          <FileUploadComponent setCollection={setCollection} />
        </div>
        <div className="w-[70vw] min-h-screen border-l-2">
          <ChatComponent collection={collection} />
        </div>
      </div>
    </div>
  );
}
